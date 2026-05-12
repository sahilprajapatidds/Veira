import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, StatusBar, StyleSheet, ActivityIndicator, RefreshControl, Alert } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { HomeScreenNavigationProp } from '../../navigation/types';
import { styles } from './style';
import { Background } from '../../component/background';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';
import { RootState } from '../../store/rootReducer';
import { fetchCurrentActivityRequest, fetchActivitiesRequest, sendSosRequest, sendWarningRequest, fetchHomeDataRequest, setUserLocation } from '../../store/slices/activitySlice';
import { getAddressFromCoords, requestLocationPermission, getCurrentLocation } from '../../utils/location';
import { triggerNativeSOSAlert, triggerNativeSOSAlertWithDelay, checkOverlayPermission, openOverlaySettings, isXiaomiDevice, openMiuiPermissions } from '../../utils/notifications';

export const formatDate = (dateStr: string) => {
    if (!dateStr) return 'Recently';
    const date = new Date(dateStr);
    const now = new Date();

    const isToday = date.toDateString() === now.toDateString();

    const timeStr = date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
    });

    if (isToday) {
        return `Today at ${timeStr}`;
    } else {
        return `${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })} at ${timeStr}`;
    }
};

export const RecentActivityCard = ({ title, date, location, distance, pace, time, contacts, userName }: any) => (
    <View style={styles.activityCard}>
        <View style={styles.activityUser}>
            <View style={styles.profileCircle}>
                <Text style={styles.profileLetter}>{userName?.charAt(0) || 'U'}</Text>
            </View>
            <View style={styles.activityBox}>
                <Text style={styles.userName}>{userName}</Text>
                <Text style={styles.activityTime}>{date || 'Today'} | {location || 'Local Route'}</Text>
            </View>
        </View>
        <Text style={styles.activityTitle}>{title} 🏃‍♂️</Text>
        <View style={styles.activityDivider} />
        <View style={styles.statsRow}>
            {/* <View style={styles.statItem}>
                <Text style={styles.statLabel}>Distance</Text>
                <Text style={styles.statValue}>{distance || '0.00 km'}</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={styles.statItem}>
                <Text style={styles.statLabel}>Pace</Text>
                <Text style={styles.statValue}>{pace || '0:00 /km'}</Text>
            </View> */}
            <View style={styles.verticalDivider} />
            <View style={styles.statItem}>
                <Text style={styles.statLabel}>Time</Text>
                <Text style={styles.statValue}>{time || '0m 0s'}</Text>
            </View>
            <View style={styles.verticalDivider} />
            <View style={styles.statItem}>
                <Text style={styles.statLabel}>Contacts</Text>
                <Text style={styles.statValue}>{contacts || '0 notified'}</Text>
            </View>
        </View>
    </View>
);

export const Home = () => {
    const navigation = useNavigation<HomeScreenNavigationProp>();
    const dispatch = useDispatch();
    const { currentActivity, isActivityRunning, homeData, loading, userLocation } = useSelector((state: RootState) => state.activity);
    const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
    const { sos } = useSelector((state: RootState) => state.settings);
    const [resolvedAddresses, setResolvedAddresses] = useState<{ [key: number]: string }>({});
    const [refreshing, setRefreshing] = useState(false);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        if (isAuthenticated) {
            dispatch(fetchCurrentActivityRequest());
            dispatch(fetchHomeDataRequest());
        }
        setTimeout(() => {
            setRefreshing(false);
        }, 1500);
    }, [isAuthenticated, dispatch]);

    const handleScroll = (event: any) => {
        const { layoutMeasurement, contentOffset, contentSize } = event.nativeEvent;
        const paddingToBottom = 50;
        const reachedBottom = layoutMeasurement.height + contentOffset.y >= contentSize.height + paddingToBottom;

        if (reachedBottom && !refreshing) {
            onRefresh();
        }
    };

    useFocusEffect(
        useCallback(() => {
            if (isAuthenticated) {
                dispatch(fetchCurrentActivityRequest());
                dispatch(fetchHomeDataRequest());
            }
        }, [isAuthenticated, dispatch])
    );

    useEffect(() => {
        if (isAuthenticated) {
            dispatch(fetchCurrentActivityRequest());
            dispatch(fetchHomeDataRequest());
        }
    }, [isAuthenticated, dispatch]);

    useEffect(() => {
        const resolveAddresses = async () => {
            const activities = homeData?.recent_activities || [];
            for (const activity of activities) {
                if (activity.id && !resolvedAddresses[activity.id] && activity.starting_location) {
                    const { lat, long } = activity.starting_location;
                    if (lat && long) {
                        const address = await getAddressFromCoords(lat, long);
                        if (address) {
                            setResolvedAddresses((prev: { [key: number]: string }) => ({ ...prev, [activity.id]: address }));
                        }
                    }
                }
            }
        };

        if (homeData?.recent_activities?.length) {
            resolveAddresses();
        }
    }, [homeData?.recent_activities]);

    const daysMapping = useMemo(() => {
        const today = new Date();
        const currentDay = today.getDay(); // 0 = Sunday, 1 = Monday
        const distanceToMonday = currentDay === 0 ? 6 : currentDay - 1;

        const startOfWeek = new Date(today);
        startOfWeek.setDate(today.getDate() - distanceToMonday);

        const labels = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
        const keys = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

        return labels.map((label, index) => {
            const date = new Date(startOfWeek);
            date.setDate(startOfWeek.getDate() + index);
            return {
                label,
                key: keys[index],
                num: date.getDate()
            };
        });
    }, []);

    const weeklyStatus = homeData?.weekly_status || {};
    const recentActivities = homeData?.recent_activities || [];
    const activeDaysCount = daysMapping.filter(item => weeklyStatus[item.key] === true).length;

    const [hasOverlayPermission, setHasOverlayPermission] = useState(true);

    useEffect(() => {
        const checkPermission = async () => {
            const hasPermission = await checkOverlayPermission();
            setHasOverlayPermission(hasPermission);

            const isXiaomi = await isXiaomiDevice();

            if (!hasPermission) {
                Alert.alert(
                    "Permission Required",
                    "For the SOS alarm to work over your lock screen, please allow 'Appear on top' in your settings.",
                    [
                        { text: "Later", style: "cancel" },
                        { text: "Open Settings", onPress: () => openOverlaySettings() }
                    ]
                );
            } else if (isXiaomi) {
                Alert.alert(
                    "Xiaomi Device Setup",
                    "To ensure SOS alerts trigger even when the app is closed, please enable these in 'Other Permissions':\n\n• Show on Lock screen\n• Start in background\n• Display pop-up windows while running in background",
                    [
                        { text: "I'll do it later", style: "cancel" },
                        { 
                            text: "Open Settings", 
                            onPress: () => openMiuiPermissions() 
                        }
                    ]
                );
            }
        };
        checkPermission();
    }, []);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor={'#fff8fa'} />
            <SafeAreaView style={{ flex: 1 }}>
                <View style={[StyleSheet.absoluteFillObject, { zIndex: -1 }]} pointerEvents="none">
                    <Background />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                    onScroll={handleScroll}
                    scrollEventThrottle={16}
                    refreshControl={
                        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#F66390" colors={["#F66390"]} />
                    }
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.greetingText}>Good Evening</Text>
                            <Text style={styles.titleText}>Stay Safe, {user?.name?.split(' ')[0] || 'User'} ✨</Text>
                            {!hasOverlayPermission && (
                                <TouchableOpacity
                                    style={{ backgroundColor: '#FFB800', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 4, marginTop: 5, alignSelf: 'flex-start' }}
                                    onPress={() => openOverlaySettings()}
                                >
                                    <Text style={{ color: 'black', fontSize: 10, fontWeight: 'bold' }}>⚠️ FIX: ALLOW APPEAR ON TOP</Text>
                                </TouchableOpacity>
                            )}
                            <TouchableOpacity 
                                style={{ backgroundColor: '#ff4d4d', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginTop: 10, alignSelf: 'flex-start' }}
                                activeOpacity={0.8}
                                onPress={() => {
                                    const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';
                                    
                                    Alert.alert("Push Test Started", "In 10 seconds, a mock SOS notification will arrive. Please lock your screen now to test.");
                                    
                                    // 1. Schedule the Native SOS Alarm (Bypasses lock screen)
                                    triggerNativeSOSAlertWithDelay(
                                        10, 
                                        "MOCK PUSH: Emergency SOS signal detected!", 
                                        isTruthy(sos?.sound_alarm), 
                                        isTruthy(sos?.vibration_feedback)
                                    );

                                    // 2. Schedule a local UI notification (Matches Firebase UI)
                                    // Triggered 3 seconds after the full-screen alert appears
                                    setTimeout(async () => {
                                        try {
                                            const notifee = require('@notifee/react-native').default;
                                            await notifee.displayNotification({
                                                title: '🚨 Emergency SOS Received',
                                                body: 'An emergency signal was detected from a contact.',
                                                android: {
                                                    channelId: 'ALARM_CHANNEL',
                                                    importance: 4,
                                                    pressAction: { id: 'default' },
                                                },
                                            });
                                        } catch (e) {}
                                    }, 13000);
                                }}
                            >
                                <Text style={{ color: 'white', fontSize: 12, fontWeight: 'bold' }}>🚨 TEST LOCK-SCREEN SOS (10s Delay)</Text>
                            </TouchableOpacity>
                        </View>
                        <TouchableOpacity style={styles.profileCircle} onPress={() => (navigation as any).navigate('ProfileScreen')}>
                            {user?.avatar ? (
                                <Image
                                    source={{ uri: user.avatar }}
                                    style={{ width: '100%', height: '100%', borderRadius: 100 }}
                                />
                            ) : (
                                <Text style={styles.profileLetter}>{user?.name?.charAt(0) || 'U'}</Text>
                            )}
                        </TouchableOpacity>
                    </View>

                    {/* Start Activity Card */}
                    <View style={styles.startActivityCard}>
                        <View style={styles.startActivityTop}>
                            <View style={styles.iconBox}>
                                <Image
                                    source={require('../../assets/images/activity.png')}
                                    style={styles.iconSm}
                                    tintColor={'#F66390'}
                                />
                            </View>
                            <View>
                                <Text style={styles.startTitle}>
                                    {isActivityRunning ? 'Activity Tracking Active' : 'Start your activity'}
                                </Text>
                                <Text style={styles.startSub}>
                                    {isActivityRunning
                                        ? `Currently: ${currentActivity?.activity_name || 'Running'}`
                                        : 'Let your contacts know and stay safe'}
                                </Text>
                            </View>
                        </View>
                        <TouchableOpacity
                            style={styles.btnStartMain}
                            activeOpacity={0.8}
                            onPress={() => navigation.navigate('ActivityTab')}
                        >
                            <Text style={styles.btnStartMainText}>
                                {isActivityRunning ? 'View Tracking' : 'Start Activity'}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    {/* Weekly Consistency */}
                    <View style={styles.weeklyCard}>
                        <View style={styles.weeklyHeader}>
                            <Text style={styles.weeklyTitle}>Weekly Consistency</Text>
                            <View style={styles.weeklyBadge}>
                                <Text style={styles.weeklyBadgeText}>{activeDaysCount} / 7 days</Text>
                            </View>
                        </View>
                        <View style={styles.daysContainer}>
                            {daysMapping.map((item, index) => {
                                const isActive = weeklyStatus[item.key] === true;
                                return (
                                    <View key={index} style={styles.dayItem}>
                                        <View style={[styles.dayCircle, isActive && styles.dayCircleActive]}>
                                            {isActive ? (
                                                <Image
                                                    source={require('../../assets/images/activity.png')}
                                                    style={styles.dayIcon}
                                                />
                                            ) : (
                                                <Text style={styles.dayNumber}>{item.num}</Text>
                                            )}
                                        </View>
                                        <Text style={styles.dayLetter}>{item.label}</Text>
                                    </View>
                                );
                            })}
                        </View>
                        <View style={styles.progressBarBg}>
                            <View style={[styles.progressBarFill, { width: `${(activeDaysCount / 7) * 100}%` }]} />
                        </View>
                        <Text style={styles.consistencyText}>
                            {activeDaysCount === 7 ? 'Perfect week! 💪' : `${7 - activeDaysCount} more active days for a perfect week 💪`}
                        </Text>
                    </View>

                    {/* Safety Streak */}
                    {/* <View style={[styles.streakBar, { justifyContent: "space-between" }]}>
                        <View style={{ flexDirection: "row", alignItems: "center" }} >
                            <View style={styles.streakIconCircle}>
                                <Image
                                    source={require('../../assets/images/ranking.png')}
                                    style={[styles.iconSm, { tintColor: '#FFFFFF' }]}
                                />
                            </View>

                            <View style={{ marginLeft: horizontalScale(12) }} >
                                <Text style={styles.streakTextMain}>5 Day Safety Streak 🔥</Text>
                                <Text style={styles.streakTextSub}>You’re building a strong safety habit</Text>
                            </View>
                            <Image
                                source={require('../../assets/images/ranking.png')}
                                style={styles.rankingIcon}
                            />
                        </View>
                        <View style={[styles.streakIconCircle, { backgroundColor: '#F5C7421A', alignSelf: "flex-end" }]}>
                            <Image
                                source={require('../../assets/images/star.png')}
                                style={{
                                    width: horizontalScale(24),
                                    height: horizontalScale(24), tintColor: "#F5C742"
                                }}
                            />
                        </View>
                    </View> */}

                    {/* Recent Activity */}
                    <View style={styles.sectionHeader}>
                        <Text style={styles.sectionTitle}>Recent Activity</Text>
                        <TouchableOpacity onPress={() => (navigation as any).navigate('AllActivities')}>
                            <Text style={styles.viewAllText}>View all</Text>
                        </TouchableOpacity>
                    </View>

                    {loading && recentActivities.length === 0 ? (
                        <View style={{ padding: verticalScale(40), alignItems: 'center' }}>
                            <ActivityIndicator size="large" color="#F66390" />
                            <Text style={{ marginTop: 10, fontFamily: 'InstrumentSans-Regular', color: '#94A3B8' }}>Loading activities...</Text>
                        </View>
                    ) : recentActivities && recentActivities.length > 0 ? (
                        recentActivities
                            .slice(0, 5)
                            .map((activity: any, index: number) => (
                                <RecentActivityCard
                                    key={activity.id || index}
                                    title={activity.activity_name}
                                    date={formatDate(activity.created_at)}
                                    location={resolvedAddresses[activity.id] || activity.location_name || activity.location || "Local Trip"}
                                    distance={activity.distance ? `${activity.distance} km` : `- km`}
                                    pace={activity.pace ? `${activity.pace} /km` : `- /km`}
                                    time={`${activity.expected_duration || '0'} min`}
                                    contacts={`${activity.connected_contact?.length || 0} notified`}
                                    userName={user?.name || 'User'}
                                />
                            ))
                    ) : (
                        <View style={{ padding: verticalScale(20), alignItems: 'center' }}>
                            <Text style={{ fontFamily: 'InstrumentSans-Regular', color: '#94A3B8' }}>No recent activities found.</Text>
                        </View>
                    )}

                </ScrollView>
            </SafeAreaView>
        </View>
    );
};
