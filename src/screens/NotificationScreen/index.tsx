import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, Image, Switch, ScrollView, PermissionsAndroid, Platform, Alert, AppState } from 'react-native';
import Toast from 'react-native-toast-message';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import DeviceInfo from 'react-native-device-info';
import notifee, { AuthorizationStatus } from '@notifee/react-native';
import { Background } from '../../component/background';
import { styles } from './styles';
import { RootState } from '../../store/rootReducer';
import { updateSettingsRequest, setLocalSettings } from '../../store/slices/settingsSlice';

const NotificationItem = React.memo(({
    icon,
    title,
    subtitle,
    value,
    onToggle,
    warning
}: {
    icon: any,
    title: string,
    subtitle: string,
    value: boolean,
    onToggle: () => void,
    warning?: string
}) => (
    <View style={styles.notificationItem}>
        <View style={styles.itemLeft}>
            <View style={styles.iconContainer}>
                <Image source={icon} style={styles.itemIcon} />
            </View>
            <View style={styles.textContainer}>
                <Text style={styles.itemTitle}>{title}</Text>
                <Text style={[styles.itemSubtitle, warning ? { color: '#EF4444' } : null]}>
                    {warning ? warning : subtitle}
                </Text>
            </View>
        </View>
        <Switch
            trackColor={{ false: '#767577', true: '#F66390' }}
            thumbColor={value ? '#FFFFFF' : '#f4f3f4'}
            ios_backgroundColor="#3e3e3e"
            onValueChange={onToggle}
            value={value}
            style={styles.switch}
        />
    </View>
));

export const NotificationScreen = () => {
    const navigation = useNavigation();
    const isFocused = useIsFocused();
    const dispatch = useDispatch();
    const { notification } = useSelector((state: RootState) => state.settings);

    const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';

    const [localNotification, setLocalNotification] = React.useState({
        push_notifications: isTruthy(notification?.push_notifications),
        sound: true, // Local state for sound control
        vibration: isTruthy(notification?.vibration),
        silent_hours: isTruthy(notification?.silent_hours),
        sos_alerts: isTruthy(notification?.sos_alerts),
        activity_reminders: isTruthy(notification?.activity_reminders),
        contact_alerts: isTruthy(notification?.contact_alerts),
    });

    const [systemState, setSystemState] = React.useState({
        notificationPermission: true,
        isMuted: false,
        hasVibrator: true,
    });

    const refreshSystemStates = React.useCallback(async () => {
        try {
            // Check Notification Permission via Notifee (more accurate)
            const settings = await notifee.getNotificationSettings();
            const hasPermission = settings.authorizationStatus >= AuthorizationStatus.AUTHORIZED;

            // Check Vibration Hardware
            let vibratorPresent = true;
            if (Platform.OS === 'android') {
                // @ts-ignore
                if (typeof DeviceInfo.hasSystemFeature === 'function') {
                    // @ts-ignore
                    vibratorPresent = await DeviceInfo.hasSystemFeature('android.hardware.vibrator');
                }
            }

            // Mute/Silent check via Power State
            const powerState = typeof DeviceInfo.getPowerState === 'function'
                ? await DeviceInfo.getPowerState()
                : { lowPowerMode: false };

            setSystemState({
                notificationPermission: hasPermission,
                isMuted: powerState.lowPowerMode,
                hasVibrator: vibratorPresent,
            });

            // Auto-sync local state if system permission is OFF
            if (!hasPermission && localNotification.push_notifications) {
                setLocalNotification(prev => ({ ...prev, push_notifications: false }));
            }
        } catch (e) {
            console.log('Error refreshing notification system states:', e);
        }
    }, [localNotification.push_notifications]);

    React.useEffect(() => {
        if (isFocused) {
            refreshSystemStates();
            const interval = setInterval(refreshSystemStates, 5000);
            return () => clearInterval(interval);
        }
    }, [isFocused, refreshSystemStates]);

    React.useEffect(() => {
        const subscription = AppState.addEventListener('change', nextAppState => {
            if (nextAppState === 'active' && isFocused) {
                refreshSystemStates();
            }
        });
        return () => subscription.remove();
    }, [isFocused, refreshSystemStates]);

    React.useEffect(() => {
        if (notification) {
            setLocalNotification({
                push_notifications: isTruthy(notification.push_notifications),
                vibration: isTruthy(notification.vibration),
                silent_hours: isTruthy(notification.silent_hours),
                sos_alerts: isTruthy(notification.sos_alerts),
                activity_reminders: isTruthy(notification.activity_reminders),
                contact_alerts: isTruthy(notification.contact_alerts),
            });
        }
    }, [notification]);

    const triggerTestNotification = React.useCallback(async () => {
        try {
            // Request permission just in case
            await notifee.requestPermission();

            const { sound, vibration } = localNotification;

            // On Android, channel properties are locked once created.
            // We use a dynamic channel ID to ensure settings are respected during tests.
            const channelId = `test_channel_${sound ? 'sound' : 'nosound'}_${vibration ? 'vib' : 'novib'}`;

            // Create a channel (required for Android)
            await notifee.createChannel({
                id: channelId,
                name: `Test Channel (${sound ? 'Sound' : 'Silent'})`,
                importance: 4,
                vibration: vibration,
                sound: sound ? 'default' : undefined,
            });

            // Display a notification
            await notifee.displayNotification({
                title: '🔔 Test Notification',
                body: `Vibration: ${vibration ? 'ON' : 'OFF'} • Sound: ${sound ? 'ON' : 'OFF'}`,
                android: {
                    channelId,
                    pressAction: {
                        id: 'default',
                    },
                },
            });

            Toast.show({
                type: 'success',
                text1: 'Notification Sent',
                text2: `Mode: ${sound ? 'Sound' : 'Silent'} ${vibration ? '+ Vibration' : ''}`
            });
        } catch (e) {
            console.log('Error triggering test notification:', e);
            Alert.alert('Test Failed', 'Could not trigger notification. Please check system permissions.');
        }
    }, [localNotification]);

    const toggleSetting = React.useCallback(async (setting: keyof typeof localNotification) => {
        const nextVal = !localNotification[setting];

        if (nextVal && setting === 'push_notifications') {
            if (Platform.OS === 'android' && Platform.Version >= 33) {
                const granted = await PermissionsAndroid.request(
                    'android.permission.POST_NOTIFICATIONS' as any,
                    {
                        title: 'Notification Permission',
                        message: 'Aura needs permission to send you safety alerts and activity reminders.',
                        buttonPositive: 'Allow',
                        buttonNegative: 'Deny',
                    }
                );
                if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
                    return;
                }
            }
        }

        const updatedLocal = { ...localNotification, [setting]: nextVal };
        setLocalNotification(updatedLocal);

        const apiPayload: any = {
            push_notifications: updatedLocal.push_notifications ? 1 : 0,
            vibration: updatedLocal.vibration ? 1 : 0,
            silent_hours: updatedLocal.silent_hours ? 1 : 0,
            sos_alerts: updatedLocal.sos_alerts ? 1 : 0,
            activity_reminders: updatedLocal.activity_reminders ? 1 : 0,
            contact_alerts: updatedLocal.contact_alerts ? 1 : 0,
        };

        dispatch(setLocalSettings({ category: 'notification', settings: apiPayload }));
        dispatch(updateSettingsRequest({ category: 'notification', settings: apiPayload }));
    }, [localNotification, dispatch]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer} pointerEvents="none">
                    <Background />
                </View>

                {/* Header Container */}
                <View style={styles.headerWrapper}>
                    <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
                        <Image source={require('../../assets/images/back.png')} style={styles.backIcon} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Notifications</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>


                    <Text style={styles.sectionTitle}>GENERAL</Text>
                    <NotificationItem
                        icon={require('../../assets/images/notification-bing.png')}
                        title="Push Notifications"
                        subtitle="Receive push notifications"
                        value={localNotification.push_notifications}
                        onToggle={() => toggleSetting('push_notifications')}
                        warning={!systemState.notificationPermission ? "Permission disabled in system settings" : undefined}
                    />

                    <NotificationItem
                        icon={require('../../assets/images/mobile.png')}
                        title="Vibration"
                        subtitle="Vibrate for alerts"
                        value={localNotification.vibration}
                        onToggle={() => toggleSetting('vibration')}
                        warning={!systemState.hasVibrator ? "Haptics not supported on this device" : undefined}
                    />

                    <NotificationItem
                        icon={require('../../assets/images/notification-bing.png')}
                        title="Silent Hours"
                        subtitle="Mute non-urgent alerts at night"
                        value={localNotification.silent_hours}
                        onToggle={() => toggleSetting('silent_hours')}
                        warning={systemState.isMuted ? "System is currently in silent mode" : undefined}
                    />

                    <Text style={[styles.sectionTitle, { marginTop: 10 }]}>ALERTS</Text>
                    <NotificationItem
                        icon={require('../../assets/images/shield-tick.png')}
                        title="SOS Alerts"
                        subtitle="Emergency SOS notifications"
                        value={localNotification.sos_alerts}
                        onToggle={() => toggleSetting('sos_alerts')}
                    />

                    <NotificationItem
                        icon={require('../../assets/images/message-notif.png')}
                        title="Activity Reminders"
                        subtitle="Check-in and activity mode reminders"
                        value={localNotification.activity_reminders}
                        onToggle={() => toggleSetting('activity_reminders')}
                    />

                    <NotificationItem
                        icon={require('../../assets/images/notification-bing.png')}
                        title="Contact Alerts"
                        subtitle="When contacts request your location"
                        value={localNotification.contact_alerts}
                        onToggle={() => toggleSetting('contact_alerts')}
                    />
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};
