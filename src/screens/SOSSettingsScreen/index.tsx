import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, Image, Switch, ScrollView, Alert, Platform, AppState, Linking, PermissionsAndroid } from 'react-native';
import Toast from 'react-native-toast-message';
import Slider from '@react-native-community/slider';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import DeviceInfo from 'react-native-device-info';
import { Background } from '../../component/background';
import { styles } from './styles';
import { RootState } from '../../store/rootReducer';
import { updateSettingsRequest, setLocalSettings } from '../../store/slices/settingsSlice';
import { checkOverlayPermission, isXiaomiDevice, openOverlaySettings, openMiuiPermissions, startTestMode, stopTestMode } from '../../utils/notifications';

const SettingItem = React.memo(({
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
    <View style={styles.settingItem}>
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

export const SOSSettingsScreen = () => {
    const navigation = useNavigation();
    const isFocused = useIsFocused();
    const dispatch = useDispatch();
    const { sos, error } = useSelector((state: RootState) => state.settings);

    React.useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'SOS Setting Error',
                text2: error
            });
        }
    }, [error]);

    const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';

    const [localSos, setLocalSos] = React.useState({
        sos_countdown: sos?.sos_countdown != null ? Number(sos.sos_countdown) : 5,
        auto_send_sms: isTruthy(sos?.auto_send_sms),
        sound_alarm: isTruthy(sos?.sound_alarm),
        vibration_feedback: isTruthy(sos?.vibration_feedback),
    });

    const [systemState, setSystemState] = React.useState({
        isMuted: false,
        hasVibrator: true,
        canSendSMS: true,
        hasOverlayPermission: true,
        isXiaomi: false,
        hasNotificationPermission: true,
    });

    // ── TEST MODE STATE ────────────────────────────────────────────────────────
    const [testModeActive, setTestModeActive] = React.useState(false);
    const [testStatusMsg, setTestStatusMsg] = React.useState('');
    const [nextAlertIn, setNextAlertIn] = React.useState(0); // seconds until next alert
    const testCountdownRef = React.useRef<ReturnType<typeof setInterval> | null>(null);

    const handleStartTest = React.useCallback(async () => {
        const msg = await startTestMode();
        setTestStatusMsg(msg);
        setTestModeActive(true);
        setNextAlertIn(1 * 60); // 1 min
        // Tick down every second
        if (testCountdownRef.current) clearInterval(testCountdownRef.current);
        testCountdownRef.current = setInterval(() => {
            setNextAlertIn(prev => {
                if (prev <= 1) return 1 * 60; // reset for next round
                return prev - 1;
            });
        }, 1000);
        Toast.show({ type: 'success', text1: '✅ Test Mode Started', text2: 'SOS will fire every 1 min' });
    }, []);

    const handleStopTest = React.useCallback(async () => {
        const msg = await stopTestMode();
        setTestStatusMsg(msg);
        setTestModeActive(false);
        setNextAlertIn(0);
        if (testCountdownRef.current) {
            clearInterval(testCountdownRef.current);
            testCountdownRef.current = null;
        }
        Toast.show({ type: 'info', text1: '🛑 Test Mode Stopped', text2: 'All scheduled alerts cancelled' });
    }, []);

    React.useEffect(() => {
        return () => {
            if (testCountdownRef.current) clearInterval(testCountdownRef.current);
        };
    }, []);

    const formatCountdown = (secs: number) => {
        const m = Math.floor(secs / 60).toString().padStart(2, '0');
        const s = (secs % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
    };
    // ── END TEST MODE STATE ────────────────────────────────────────────────────

    const refreshSystemStates = React.useCallback(async () => {
        try {
            let vibratorPresent = true;
            if (Platform.OS === 'android') {
                // @ts-ignore
                if (typeof DeviceInfo.hasSystemFeature === 'function') {
                    // @ts-ignore
                    vibratorPresent = await DeviceInfo.hasSystemFeature('android.hardware.vibrator');
                }
            }

            const powerState = typeof DeviceInfo.getPowerState === 'function'
                ? await DeviceInfo.getPowerState()
                : { lowPowerMode: false };

            // Check if device can send SMS
            let smsCapable = true;
            try {
                smsCapable = await Linking.canOpenURL('sms:');
            } catch (e) {
                smsCapable = false;
            }

            const overlayPerm = await checkOverlayPermission();
            const xiaomi = await isXiaomiDevice();

            setSystemState({
                isMuted: powerState.lowPowerMode,
                hasVibrator: vibratorPresent,
                canSendSMS: smsCapable,
                hasOverlayPermission: overlayPerm,
                isXiaomi: xiaomi,
                hasNotificationPermission: await DeviceInfo.hasSystemFeature('android.software.notifications') && (Platform.OS === 'android' && Platform.Version >= 33 ? (await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS)) : true),
            });
        } catch (e) {
            console.log('Error refreshing SOS system states:', e);
        }
    }, []);

    React.useEffect(() => {
        if (isFocused) {
            refreshSystemStates();
            const interval = setInterval(refreshSystemStates, 10000);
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
        if (sos) {
            setLocalSos({
                sos_countdown: sos.sos_countdown != null ? Number(sos.sos_countdown) : 5,
                auto_send_sms: isTruthy(sos.auto_send_sms),
                sound_alarm: isTruthy(sos.sound_alarm),
                vibration_feedback: isTruthy(sos.vibration_feedback),
            });
        }
    }, [sos]);

    const toggleSetting = React.useCallback((setting: keyof typeof localSos) => {
        const nextVal = !localSos[setting];
        const updatedLocal = { ...localSos, [setting]: nextVal };

        setLocalSos(updatedLocal);

        const apiPayload: any = {
            sos_countdown: updatedLocal.sos_countdown,
            auto_send_sms: updatedLocal.auto_send_sms ? 1 : 0,
            sound_alarm: updatedLocal.sound_alarm ? 1 : 0,
            vibration_feedback: updatedLocal.vibration_feedback ? 1 : 0,
        };

        dispatch(setLocalSettings({ category: 'sos', settings: apiPayload }));
        dispatch(updateSettingsRequest({ category: 'sos', settings: apiPayload }));
    }, [localSos, dispatch]);

    const updateCountdown = React.useCallback((newVal: number) => {
        if (newVal < 0 || newVal > 30) return;

        const updatedLocal = { ...localSos, sos_countdown: newVal };
        setLocalSos(updatedLocal);

        const apiPayload: any = {
            sos_countdown: newVal,
            auto_send_sms: updatedLocal.auto_send_sms ? 1 : 0,
            sound_alarm: updatedLocal.sound_alarm ? 1 : 0,
            vibration_feedback: updatedLocal.vibration_feedback ? 1 : 0,
        };

        dispatch(setLocalSettings({ category: 'sos', settings: apiPayload }));
        dispatch(updateSettingsRequest({ category: 'sos', settings: apiPayload }));
    }, [localSos, dispatch]);

    const countdown = localSos.sos_countdown;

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
                    <Text style={styles.headerTitle}>SOS Settings</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>

                    {/* Status Card */}
                    <View style={styles.statusCard}>
                        <View style={styles.statusLeft}>
                            <View style={[styles.statusIconContainer, (systemState.isMuted || !systemState.canSendSMS || !systemState.hasOverlayPermission) && { backgroundColor: '#EF4444' }]}>
                                <Image source={require('../../assets/images/volume-high.png')} style={styles.statusIcon} />
                            </View>
                            <View style={styles.statusTextContainer}>
                                <Text style={styles.statusTitle}>
                                    {!systemState.hasOverlayPermission ? 'SOS Restricted' : (systemState.isMuted || !systemState.canSendSMS) ? 'SOS Limited' : 'SOS Ready'}
                                </Text>
                                <Text style={styles.statusSubtitle}>
                                    {!systemState.hasOverlayPermission && '⚠️ Display Over Apps permission missing\n'}
                                    {!systemState.hasNotificationPermission && '⚠️ Notification permission denied\n'}
                                    {systemState.isMuted && '⚠️ Battery Saver may limit background alerts\n'}
                                    {!systemState.canSendSMS && '⚠️ Device cannot send SOS SMS messages\n'}
                                    {(systemState.hasOverlayPermission && systemState.hasNotificationPermission && !systemState.isMuted && systemState.canSendSMS) && '✅ All systems ready'}
                                </Text>
                            </View>
                            <View style={(systemState.hasOverlayPermission && systemState.hasNotificationPermission) ? ((systemState.isMuted || !systemState.canSendSMS) ? styles.redDotContainer : styles.greenDotContainer) : styles.redDotContainer}>
                                <View style={(systemState.hasOverlayPermission && systemState.hasNotificationPermission) ? ((systemState.isMuted || !systemState.canSendSMS) ? { ...styles.greenDot, backgroundColor: '#FBBF24' } : styles.greenDot) : styles.redDot} />
                            </View>
                        </View>

                        {!systemState.hasNotificationPermission && (
                            <TouchableOpacity
                                style={{ marginTop: 12, backgroundColor: '#3B82F6', padding: 10, borderRadius: 8, alignItems: 'center' }}
                                onPress={async () => {
                                    if (Platform.OS === 'android' && Platform.Version >= 33) {
                                        await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
                                        refreshSystemStates();
                                    }
                                }}
                            >
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>Enable Notifications</Text>
                            </TouchableOpacity>
                        )}

                        {!systemState.hasOverlayPermission && (
                            <TouchableOpacity
                                style={{ marginTop: 12, backgroundColor: '#EF4444', padding: 10, borderRadius: 8, alignItems: 'center' }}
                                onPress={openOverlaySettings}
                            >
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>Enable Display Over Apps</Text>
                            </TouchableOpacity>
                        )}

                        {systemState.isXiaomi && (
                            <TouchableOpacity
                                style={{ marginTop: 8, backgroundColor: '#3B82F6', padding: 10, borderRadius: 8, alignItems: 'center' }}
                                onPress={openMiuiPermissions}
                            >
                                <Text style={{ color: 'white', fontWeight: 'bold' }}>Enable MIUI Lock Screen Permission</Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Countdown Card */}
                    <View style={styles.countdownCard}>
                        <View style={styles.countdownHeader}>
                            <View style={styles.countdownIconContainer}>
                                <Image source={require('../../assets/images/clock.png')} style={styles.countdownIcon} />
                            </View>
                            <View style={styles.countdownTextContainer}>
                                <Text style={styles.countdownTitle}>SOS Countdown</Text>
                                <Text style={styles.countdownSubtitle}>Time before alert is sent</Text>
                            </View>
                        </View>

                        <View style={styles.sliderContainer}>
                            <TouchableOpacity
                                onPress={() => updateCountdown(countdown - 1)}
                                style={{ padding: 10 }}
                            >
                                <Text style={{ color: '#F66390', fontSize: 24, fontWeight: 'bold' }}>-</Text>
                            </TouchableOpacity>
                            <View style={[styles.sliderTrack, { flex: 1, marginHorizontal: 10 }]}>
                                <View style={[styles.sliderFill, { width: `${(countdown / 30) * 100}%` }]} />
                                <View style={[styles.sliderThumb, { left: `${(countdown / 30) * 100}%` }]} />
                            </View>
                            <TouchableOpacity
                                onPress={() => updateCountdown(countdown + 1)}
                                style={{ padding: 10 }}
                            >
                                <Text style={{ color: '#F66390', fontSize: 20, fontWeight: 'bold' }}>+</Text>
                            </TouchableOpacity>
                            <Text style={styles.sliderValue}>{countdown}s</Text>
                        </View>
                    </View>

                    <SettingItem
                        icon={require('../../assets/images/message-notif.png')}
                        title="Auto Send SMS"
                        subtitle="Send location via SMS to all contacts"
                        value={localSos.auto_send_sms}
                        onToggle={() => toggleSetting('auto_send_sms')}
                        warning={!systemState.canSendSMS ? "Device cannot send SMS messages" : undefined}
                    />

                    <SettingItem
                        icon={require('../../assets/images/volume-high.png')}
                        title="Sound Alarm"
                        subtitle="Play loud alarm sound on SOS"
                        value={localSos.sound_alarm}
                        onToggle={() => toggleSetting('sound_alarm')}
                        warning={systemState.isMuted ? "System muted: Alarm may not sound" : undefined}
                    />

                    <SettingItem
                        icon={require('../../assets/images/mobile.png')}
                        title="Vibration Feedback"
                        subtitle="Vibrate device during SOS countdown"
                        value={localSos.vibration_feedback}
                        onToggle={() => toggleSetting('vibration_feedback')}
                        warning={!systemState.hasVibrator ? "Haptics not supported on this device" : undefined}
                    />

                    {/* ── DEV TEST PANEL ─────────────────────────────────────────── */}
                    <View style={{
                        marginTop: 24,
                        borderRadius: 16,
                        overflow: 'hidden',
                        borderWidth: 2,
                        borderColor: '#F59E0B',
                        backgroundColor: '#1C1400',
                    }}>
                        {/* Warning banner */}
                        <View style={{ backgroundColor: '#F59E0B', paddingVertical: 8, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center' }}>
                            <Text style={{ fontSize: 16, marginRight: 8 }}>⚠️</Text>
                            <Text style={{ color: '#000', fontWeight: '800', fontSize: 14, letterSpacing: 1 }}>DEV TEST MODE — REMOVE BEFORE RELEASE</Text>
                        </View>

                        <View style={{ padding: 16 }}>
                            <Text style={{ color: '#FDE68A', fontSize: 13, marginBottom: 12, lineHeight: 20 }}>
                                {'Schedules a silent SOS alert every 1 min via Android AlarmManager.\nTests all 3 states: \n  1️⃣ App open\n  2️⃣ App closed, device unlocked\n  3️⃣ App closed, device locked'}
                            </Text>

                            {/* Status row */}
                            {testModeActive && (
                                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 14, backgroundColor: '#292000', borderRadius: 10, padding: 12 }}>
                                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: '#4ADE80', marginRight: 10 }} />
                                    <Text style={{ color: '#4ADE80', fontWeight: '700', fontSize: 13, flex: 1 }}>Active — next alert in</Text>
                                    <Text style={{ color: '#FFFFFF', fontWeight: '900', fontSize: 22, fontVariant: ['tabular-nums'] }}>
                                        {formatCountdown(nextAlertIn)}
                                    </Text>
                                </View>
                            )}

                            {/* Message */}
                            {testStatusMsg.length > 0 && (
                                <Text style={{ color: '#9CA3AF', fontSize: 12, marginBottom: 12 }} numberOfLines={2}>
                                    {testStatusMsg}
                                </Text>
                            )}

                            {/* Notifications List */}
                            <View style={{ marginTop: 16, paddingTop: 16, borderTopWidth: 1, borderTopColor: '#374151' }}>
                                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                    <Text style={{ color: '#FDE68A', fontWeight: 'bold' }}>Active Notifications</Text>
                                    <TouchableOpacity 
                                        onPress={async () => {
                                            const list = await import('../../utils/notifications').then(m => m.getDisplayedNotifications());
                                            
                                            // ── DETAILED CONSOLE LOG ─────────────────────────────────────
                                            console.log('\n========== ACTIVE NOTIFICATIONS LIST ==========');
                                            if (list.length === 0) {
                                                console.log('[DEBUG] No active notifications found in tray.');
                                                Alert.alert("No Notifications", "There are currently no active notifications from this app in the system tray.");
                                            } else {
                                                console.log(`[DEBUG] Found ${list.length} notifications:`);
                                                list.forEach((n, i) => {
                                                    console.log(`\n[${i + 1}] ID: ${n.id}`);
                                                    console.log(`    Title: ${n.notification.title}`);
                                                    console.log(`    Body: ${n.notification.body}`);
                                                    console.log(`    Data: ${JSON.stringify(n.notification.android?.data || {}, null, 2)}`);
                                                });
                                                
                                                const details = list.map(n => `- ${n.notification.title || 'No Title'}: ${n.notification.body || 'No Body'}`).join('\n\n');
                                                Alert.alert("Active Notifications", details);
                                            }
                                            console.log('==============================================\n');
                                            // ─────────────────────────────────────────────────────────────
                                        }}
                                        style={{ backgroundColor: '#4B5563', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 4 }}
                                    >
                                        <Text style={{ color: 'white', fontSize: 10 }}>REFRESH LIST</Text>
                                    </TouchableOpacity>
                                </View>
                                <Text style={{ color: '#9CA3AF', fontSize: 11 }}>
                                    Tap refresh to see notifications currently in the system tray.
                                </Text>
                            </View>

                            {/* Buttons */}
                            <View style={{ flexDirection: 'row', gap: 10, marginTop: 16 }}>
                                <TouchableOpacity
                                    id="sos-test-now-btn"
                                    style={{
                                        flex: 1,
                                        backgroundColor: '#7C3AED',
                                        paddingVertical: 14,
                                        borderRadius: 12,
                                        alignItems: 'center',
                                    }}
                                    onPress={() => {
                                        console.log('[SOS] Manual Trigger — Testing full-screen alert');
                                        import('../../utils/notifications').then(m => {
                                            m.triggerNativeSOSAlert("MANUAL TEST: This is how the SOS alert will look.", true, true);
                                        });
                                        Toast.show({ type: 'info', text1: '🚀 Triggering Alert...', text2: 'The full-screen alert should appear now.' });
                                    }}>
                                    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 13 }}>⚡ TEST FULL-SCREEN</Text>
                                    <Text style={{ color: '#C4B5FD', fontSize: 10, marginTop: 2 }}>trigger immediately</Text>
                                </TouchableOpacity>
                            </View>

                            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                                <TouchableOpacity
                                    id="sos-test-start-btn"
                                    style={{
                                        flex: 1,
                                        backgroundColor: testModeActive ? '#374151' : '#16A34A',
                                        paddingVertical: 14,
                                        borderRadius: 12,
                                        alignItems: 'center',
                                        opacity: testModeActive ? 0.5 : 1,
                                    }}
                                    onPress={handleStartTest}
                                    disabled={testModeActive}>
                                    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>▶ START LOOP</Text>
                                    <Text style={{ color: '#86EFAC', fontSize: 11, marginTop: 2 }}>every 1 min</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    id="sos-test-stop-btn"
                                    style={{
                                        flex: 1,
                                        backgroundColor: testModeActive ? '#DC2626' : '#374151',
                                        paddingVertical: 14,
                                        borderRadius: 12,
                                        alignItems: 'center',
                                        opacity: testModeActive ? 1 : 0.5,
                                    }}
                                    onPress={handleStopTest}
                                >
                                    <Text style={{ color: '#fff', fontWeight: '800', fontSize: 14 }}>■ STOP LOOP</Text>
                                    <Text style={{ color: '#FCA5A5', fontSize: 11, marginTop: 2 }}>cancel all</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                    {/* ── END DEV TEST PANEL ──────────────────────────────────────── */}

                </ScrollView>
            </SafeAreaView>
        </View>
    );
};
