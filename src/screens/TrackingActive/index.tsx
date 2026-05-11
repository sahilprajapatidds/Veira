import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, StatusBar, StyleSheet, Modal, Switch, ActivityIndicator, Alert } from 'react-native';
import Toast from 'react-native-toast-message';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Background } from '../../component/background';
import { styles } from './styles';
import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';
import { horizontalScale } from '../../utils/responsive';
import { RootState } from '../../store/rootReducer';
import { endActivityRequest, sendSosRequest, sendWarningRequest, fetchCurrentActivityRequest, setUserLocation } from '../../store/slices/activitySlice';
import { updateSettingsRequest, setLocalSettings } from '../../store/slices/settingsSlice';
import { getCurrentLocation } from '../../utils/location';
import { displayActivityNotification, stopActivityNotification } from '../../utils/notifications';

let notifee: any = null;
let EventType: any = null;
try {
    const NotifeeModule = require('@notifee/react-native');
    notifee = NotifeeModule.default;
    EventType = NotifeeModule.EventType;
} catch (e) {
    console.log('Notifee library not found or linked.');
}

export const TrackingActiveScreen = () => {
    const navigation = useNavigation<any>();
    const dispatch = useDispatch();
    const { currentActivity, loading, isActivityRunning, error, } = useSelector((state: RootState) => state.activity);
    const { notification, location, messages } = useSelector((state: RootState) => state.settings);

    const [isModalVisible, setIsModalVisible] = useState(false);
    const [isExiting, setIsExiting] = useState(false);
    const [localToggles, setLocalToggles] = useState({
        lockScreen: false,
        notification: false,
        location: false
    });


    useEffect(() => {
        const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';
        if (isModalVisible) {
            setLocalToggles({
                lockScreen: isTruthy(notification?.sos_alerts),
                notification: isTruthy(notification?.push_notifications),
                location: isTruthy(location?.background_tracking)
            });
        }
    }, [isModalVisible, notification, location]);



    useEffect(() => {
        if (error && !error.toLowerCase().includes('not found')) {
            setIsExiting(false);
            Toast.show({
                type: 'error',
                text1: 'Tracking Error',
                text2: error
            });
        }
    }, [error]);

    // Managed Lock Screen Widget (Foreground Service)
    useEffect(() => {
        if (isActivityRunning && localToggles.lockScreen) {
            displayActivityNotification(
                `Tracking: ${currentActivity?.activity_name || 'Active'}`,
                `Remaining: ${formattedTime}`
            );
        } else {
            stopActivityNotification();
        }

        return () => {
            // Clean up if the component unmounts
            if (!isActivityRunning) {
                stopActivityNotification();
            }
        };
    }, [isActivityRunning, localToggles.lockScreen, currentActivity?.activity_name]);

    // Poll for current activity updates every 1 minute
    useFocusEffect(
        useCallback(() => {
            const interval = setInterval(() => {
                if (isActivityRunning) {
                    console.log('--- Polling for current activity update ---');
                    dispatch(fetchCurrentActivityRequest());
                }
            }, 60000); // 1 minute

            return () => clearInterval(interval);
        }, [dispatch, isActivityRunning])
    );

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isActivityRunning) {
            interval = setInterval(() => {
                dispatch(fetchCurrentActivityRequest());
            }, 60000);
        }
        return () => {
            if (interval) clearInterval(interval);
        }
    }, [isActivityRunning, dispatch]);

    useFocusEffect(
        useCallback(() => {
            if (isActivityRunning) {
                dispatch(fetchCurrentActivityRequest());
            }
        }, [isActivityRunning, dispatch])
    );



    const totalDuration = parseFloat(currentActivity?.expected_duration || '00');
    const remainingFloat = currentActivity?.remaining_minutes !== undefined ? parseFloat(currentActivity.remaining_minutes) : totalDuration;
    console.log('remainingFloat ====>>>>', remainingFloat);
    const safeRemaining = Math.max(0, remainingFloat);
    const percentageRemaining = Math.max(0, Math.min(1, safeRemaining / totalDuration));

    const minutes = Math.floor(safeRemaining);
    const seconds = Math.floor((safeRemaining - minutes) * 60);
    const formattedTime = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    console.log('formattedTime ====>>>>', formattedTime);

    const circumference = 2 * Math.PI * horizontalScale(107.5);
    // dashOffset = circumference means empty, 0 means full. 
    // To fill it progressively, offset should relate to remaining time directly.
    const dashOffset = circumference * percentageRemaining;

    const handleEnableQuickAccess = () => {
        const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';
        let hasNotificationChanges = false;
        let notifSettings: any = { ...notification };

        let hasLocationChanges = false;
        let locSettings: any = { ...location };

        const locLock = localToggles.lockScreen ? 1 : 0;
        const prevLock = isTruthy(notification?.sos_alerts) ? 1 : 0;
        if (locLock !== prevLock) {
            hasNotificationChanges = true;
            notifSettings.sos_alerts = locLock;
        }

        const locNotif = localToggles.notification ? 1 : 0;
        const prevNotif = isTruthy(notification?.push_notifications) ? 1 : 0;
        if (locNotif !== prevNotif) {
            hasNotificationChanges = true;
            notifSettings.push_notifications = locNotif;
        }

        const locTrack = localToggles.location ? 1 : 0;
        const prevTrack = isTruthy(location?.background_tracking) ? 1 : 0;
        if (locTrack !== prevTrack) {
            hasLocationChanges = true;
            locSettings.background_tracking = locTrack;
        }

        if (hasNotificationChanges) {
            dispatch(setLocalSettings({ category: 'notification', settings: notifSettings }));
            dispatch(updateSettingsRequest({ category: 'notification', settings: notifSettings }));
        }

        if (hasLocationChanges) {
            dispatch(setLocalSettings({ category: 'location', settings: locSettings }));
            dispatch(updateSettingsRequest({ category: 'location', settings: locSettings }));
        }

        setIsModalVisible(false);
    };

    const handleExitActivity = async () => {
        if (currentActivity?.id) {
            Alert.alert(
                "Exit Activity",
                "Are you sure you want to exit the activity?",
                [
                    {
                        text: "Cancel",
                        style: "cancel"
                    },
                    {
                        text: "Exit",
                        onPress: async () => {
                            setIsExiting(true);
                            let exitLocation = { lat: 21.218289, long: 72.814266 }; // Fallback
                            try {
                                const currentPos = await getCurrentLocation();
                                exitLocation = currentPos;
                                dispatch(setUserLocation(currentPos));
                                console.log('REAL EXIT LOCATION FETCHED ======>>>>', exitLocation);
                            } catch (err) {
                                console.log('Location Error:', err);
                            }

                            dispatch(endActivityRequest({
                                id: currentActivity.id,
                                location: exitLocation,
                                auto_send_end_message: messages?.end_activity_message || 'Thank you for tracking me, activity finished!'
                            }));

                            // Direct navigation to ActivityTab within MainTabs
                            setTimeout(() => {
                                setIsExiting(false);
                                navigation.navigate('MainTabs', { screen: 'ActivityTab' });
                            }, 500);
                        },
                        style: "destructive"
                    }
                ]
            );
        } else {
            navigation.reset({ index: 0, routes: [{ name: 'MainTabs', params: { screen: 'ActivityTab' } }], });
        }
    };

    const handleSendSos = () => {
        if (currentActivity?.id) {
            navigation.navigate('SendWarningAlertScreen', { alertType: 'sos' });
        }
    };

    const handleSendWarning = async () => {
        if (currentActivity?.id) {
            Alert.alert(
                "Send Warning?",
                "This will send a discreet SMS with your live location to your trusted contacts.",
                [
                    { text: "Cancel", style: "cancel" },
                    {
                        text: "Send Warning",
                        onPress: async () => {
                            let location = { lat: 21.221479, long: 72.813392 }; // Fallback
                            try {
                                const currentPos = await getCurrentLocation();
                                location = currentPos;
                                dispatch(setUserLocation(currentPos));
                                console.log('WARNING LOCATION FETCHED ======>>>>', location);
                            } catch (err) {
                                console.log('Location Error:', err);
                            }

                            dispatch(sendWarningRequest({
                                activityId: currentActivity.id,
                                location: location
                            }));
                        },
                        style: "destructive"
                    }
                ]
            );
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer} pointerEvents="none">
                    <Background />
                </View>

                <ScrollView contentContainerStyle={styles.contentScroll} showsVerticalScrollIndicator={false}>
                    {/* Top First Card - Tracking Active */}
                    <View style={styles.trackingCard}>
                        <View style={styles.trackingCardLeft}>
                            <View style={styles.greenDotContainer}>
                                <View style={styles.greenDot} />
                            </View>
                            <Text style={styles.trackingText}>
                                Tracking {currentActivity?.activity_name || 'Active'}
                            </Text>
                        </View>
                        <Image source={require('../../assets/images/map.png')} style={styles.mapIcon} />
                    </View>

                    {/* Top Second Card - Quick Access */}
                    <TouchableOpacity style={styles.quickAccessCard} activeOpacity={0.8} onPress={() => setIsModalVisible(true)}>
                        <View style={styles.quickAccessLeft}>
                            <View style={styles.lockIconContainer}>
                                <Image source={require('../../assets/images/lock.png')} style={styles.lockIcon} />
                            </View>
                            <View>
                                <Text style={styles.quickAccessTitle}>Enable Quick Access</Text>
                                <Text style={styles.quickAccessSubtitle}>Access alerts form lock screen & watch</Text>
                            </View>
                        </View>
                        <Image source={require('../../assets/images/downArrow.png')} style={styles.rightChevron} />
                    </TouchableOpacity>

                    {/* Circular Timer Ring */}
                    <View style={styles.timerContainer}>
                        <View style={styles.svgContainer}>
                            <Svg width={horizontalScale(230)} height={horizontalScale(230)} style={styles.svgElement}>
                                <Defs>
                                    <LinearGradient id="grad" x1="0%" y1="100%" x2="100%" y2="0%">
                                        <Stop offset="0" stopColor="#FF5C8A" />
                                        <Stop offset="1" stopColor="#FF8FAB" />
                                    </LinearGradient>
                                </Defs>
                                <Circle
                                    cx={horizontalScale(115)}
                                    cy={horizontalScale(115)}
                                    r={horizontalScale(107.5)}
                                    stroke="#F1F5F9"
                                    strokeWidth={horizontalScale(15)}
                                    fill="none"
                                />
                                <Circle
                                    cx={horizontalScale(115)}
                                    cy={horizontalScale(115)}
                                    r={horizontalScale(107.5)}
                                    stroke="url(#grad)"
                                    strokeWidth={horizontalScale(15)}
                                    fill="none"
                                    strokeDasharray={circumference}
                                    strokeDashoffset={dashOffset}
                                    strokeLinecap="round"
                                    originX={horizontalScale(115)}
                                    originY={horizontalScale(115)}
                                />
                            </Svg>

                            <View style={styles.textInnerContainer}>
                                <Text style={styles.timerValue}>
                                    {formattedTime}
                                </Text>
                                <Text style={styles.timerLabel}>Remaining</Text>
                            </View>
                        </View>
                    </View>

                    {/* Bottom Action Buttons */}
                    <View style={styles.bottomActionsContainer}>
                        <View style={styles.buttonsRow}>
                            <TouchableOpacity
                                style={styles.warnBtn}
                                activeOpacity={0.8}
                                onPress={handleSendWarning}
                                disabled={loading}
                            >
                                <Text style={styles.warnBtnText} numberOfLines={1} adjustsFontSizeToFit>Warning</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                onPress={handleSendSos}
                                style={styles.emergencyBtn}
                                activeOpacity={0.8}
                                disabled={loading}
                            >
                                <Text style={styles.emergencyBtnText} numberOfLines={1} adjustsFontSizeToFit>Emergency Alert</Text>
                            </TouchableOpacity>
                        </View>

                        <TouchableOpacity style={styles.exitBtn} activeOpacity={0.8} onPress={handleExitActivity} disabled={isExiting}>
                            {isExiting ? (
                                <ActivityIndicator color="#F66390" />
                            ) : (
                                <Text style={styles.exitBtnText}>Cancel Activity</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>

            {/* Quick Access Modal */}
            <Modal
                visible={isModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setIsModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setIsModalVisible(false)} />
                    <View style={styles.modalContent}>
                        <View style={styles.homeIndicatorContainer}>
                            <View style={styles.homeIndicator} />
                        </View>

                        <Text style={styles.modalTitle}>Enable Quick Access</Text>
                        <Text style={styles.modalSubtitle}>Get instant access to Warning and Emergency triggers without unlocking your phone.</Text>

                        {/* Lock Screen Widget */}
                        <View style={styles.settingRow}>
                            <View style={styles.settingRowLeft}>
                                <View style={styles.settingIconContainer}>
                                    <Image source={require('../../assets/images/lock.png')} style={styles.settingIcon} />
                                </View>
                                <View style={styles.settingTextContainer}>
                                    <Text style={styles.settingTitle}>Lock Screen Widget</Text>
                                    <Text style={styles.settingSubtitle}>Trigger SOS directly from lock screen</Text>
                                </View>
                            </View>
                            <Switch
                                trackColor={{ false: '#E2E8F0', true: '#FF5C8A' }}
                                thumbColor={'#FFFFFF'}
                                ios_backgroundColor="#E2E8F0"
                                onValueChange={() => setLocalToggles(prev => ({ ...prev, lockScreen: !prev.lockScreen }))}
                                value={localToggles.lockScreen}
                            />
                        </View>

                        {/* Persistent Notification */}
                        <View style={styles.settingRow}>
                            <View style={styles.settingRowLeft}>
                                <View style={styles.settingIconContainer}>
                                    <Image source={require('../../assets/images/notification-bing.png')} style={styles.settingIcon} />
                                </View>
                                <View style={styles.settingTextContainer}>
                                    <Text style={styles.settingTitle}>Persistent Notification</Text>
                                    <Text style={styles.settingSubtitle}>Always visible in notification center</Text>
                                </View>
                            </View>
                            <Switch
                                trackColor={{ false: '#E2E8F0', true: '#FF5C8A' }}
                                thumbColor={'#FFFFFF'}
                                ios_backgroundColor="#E2E8F0"
                                onValueChange={() => setLocalToggles(prev => ({ ...prev, notification: !prev.notification }))}
                                value={localToggles.notification}
                            />
                        </View>

                        {/* Always-on Location */}
                        <View style={styles.settingRow}>
                            <View style={styles.settingRowLeft}>
                                <View style={styles.settingIconContainer}>
                                    <Image source={require('../../assets/images/location.png')} style={styles.settingIcon} />
                                </View>
                                <View style={styles.settingTextContainer}>
                                    <Text style={styles.settingTitle}>Always-on Location</Text>
                                    <Text style={styles.settingSubtitle}>Required for background tracking</Text>
                                </View>
                            </View>
                            <Switch
                                trackColor={{ false: '#E2E8F0', true: '#FF5C8A' }}
                                thumbColor={'#FFFFFF'}
                                ios_backgroundColor="#E2E8F0"
                                onValueChange={() => setLocalToggles(prev => ({ ...prev, location: !prev.location }))}
                                value={localToggles.location}
                            />
                        </View>

                        <TouchableOpacity style={styles.modalPrimaryBtn} activeOpacity={0.8} onPress={handleEnableQuickAccess}>
                            <Text style={styles.modalPrimaryBtnText}>Enable Quick Access</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.modalSecondaryBtn} activeOpacity={0.8} onPress={() => setIsModalVisible(false)}>
                            <Text style={styles.modalSecondaryBtnText}>Maybe Later</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
};