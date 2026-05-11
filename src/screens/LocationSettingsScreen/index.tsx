import React from 'react';
import { View, Text, StatusBar, TouchableOpacity, Image, Switch, ScrollView, Alert, Linking, AppState, Platform } from 'react-native';
import Toast from 'react-native-toast-message';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import DeviceInfo from 'react-native-device-info';
import NetInfo from "@react-native-community/netinfo";
import { Background } from '../../component/background';
import { styles } from './styles';
import { RootState } from '../../store/rootReducer';
import { updateSettingsRequest, setLocalSettings } from '../../store/slices/settingsSlice';
import { requestLocationPermission, requestBackgroundLocationPermission, checkBackgroundLocationPermission } from '../../utils/location';

const SettingItem = React.memo(({ 
    icon, 
    title, 
    subtitle, 
    value, 
    onToggle,
    systemLinked = false
}: { 
    icon: any, 
    title: string, 
    subtitle: string, 
    value: boolean, 
    onToggle: () => void,
    systemLinked?: boolean
}) => (
    <View style={styles.settingItem}>
        <View style={styles.itemLeft}>
            <View style={styles.iconContainer}>
                <Image source={icon} style={styles.itemIcon} />
            </View>
            <View style={styles.textContainer}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                    <Text style={styles.itemTitle}>{title}</Text>
                    {systemLinked && (
                        <View style={{ backgroundColor: '#F66390', borderRadius: 4, paddingHorizontal: 5, paddingVertical: 1 }}>
                            <Text style={{ color: '#fff', fontSize: 9, fontFamily: 'InstrumentSans-SemiBold' }}>SYSTEM</Text>
                        </View>
                    )}
                </View>
                <Text style={styles.itemSubtitle}>{subtitle}{systemLinked ? ' · Tap to open settings' : ''}</Text>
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

export const LocationSettingsScreen = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { location, error } = useSelector((state: RootState) => state.settings);

    React.useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Location Setting Error',
                text2: error
            });
        }
    }, [error]);

    const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';

    const [localLocation, setLocalLocation] = React.useState({
        background_tracking: isTruthy(location?.background_tracking),
        high_accuracy_mode: false, // Will be set by system
        wifi_assisted_location: false, // Will be set by system
        battery_saver_mode: false, // Will be set by system
        location_history: isTruthy(location?.location_history),
        batteryLevel: 0,
    });

    React.useEffect(() => {
        if (location) {
            setLocalLocation(prev => ({
                ...prev,
                background_tracking: isTruthy(location.background_tracking),
                location_history: isTruthy(location.location_history),
            }));
        }
    }, [location]);

    const isFocused = useIsFocused();

    const refreshSystemStates = React.useCallback(async () => {
        try {
            // Give the OS a moment to update its state if we just returned from settings
            await new Promise(resolve => setTimeout(resolve, 500));

            // Use getPowerState as it's more reliable for both battery and low power mode
            const powerState = typeof DeviceInfo.getPowerState === 'function' 
                ? await DeviceInfo.getPowerState() 
                : { lowPowerMode: false, batteryLevel: 0 };
            
            const isLocationEnabled = typeof DeviceInfo.isLocationEnabled === 'function' 
                ? await DeviceInfo.isLocationEnabled() 
                : false;
            
            const isBackgroundAllowed = await checkBackgroundLocationPermission();
            
            // For Wi-Fi, we try to get it if available
            let detectedWifi = false;
            let wifiSupported = false;
            try {
                // @ts-ignore
                if (typeof DeviceInfo.isWifiEnabled === 'function') {
                    // @ts-ignore
                    detectedWifi = await DeviceInfo.isWifiEnabled();
                    wifiSupported = true;
                }
            } catch (e) {
                // Wifi check not supported
            }

            const isPowerSaveMode = powerState.lowPowerMode || false;
            const batteryPct = Math.round((powerState.batteryLevel || 0) * 100);
            
            // Use functional update to check against current state and update if needed
            setLocalLocation(prev => {
                const isWifiOn = wifiSupported ? detectedWifi : prev.wifi_assisted_location;

                const hasChanged = prev.battery_saver_mode !== isPowerSaveMode || 
                                  prev.high_accuracy_mode !== isLocationEnabled ||
                                  prev.wifi_assisted_location !== isWifiOn ||
                                  prev.batteryLevel !== batteryPct ||
                                  prev.background_tracking !== isBackgroundAllowed;

                if (hasChanged) {
                    const newState = { 
                        ...prev, 
                        battery_saver_mode: isPowerSaveMode,
                        high_accuracy_mode: isLocationEnabled,
                        wifi_assisted_location: isWifiOn,
                        batteryLevel: batteryPct,
                        background_tracking: isBackgroundAllowed
                    };

                    // Move side effects entirely out of the render/updater phase
                    // We use a microtask to ensure this happens after the current state update
                    Promise.resolve().then(() => {
                        const apiPayload = {
                            background_tracking: newState.background_tracking ? 1 : 0,
                            high_accuracy_mode: newState.high_accuracy_mode ? 1 : 0,
                            wifi_assisted_location: newState.wifi_assisted_location ? 1 : 0,
                            battery_saver_mode: newState.battery_saver_mode ? 1 : 0,
                            location_history: newState.location_history ? 1 : 0,
                        };
                        dispatch(setLocalSettings({ category: 'location', settings: apiPayload }));
                        dispatch(updateSettingsRequest({ category: 'location', settings: apiPayload }));
                    });

                    return newState;
                }
                return prev;
            });
        } catch (e) {
            console.log('Error refreshing system states:', e);
        }
    }, [dispatch]);

    React.useEffect(() => {
        if (isFocused) {
            refreshSystemStates();
            
            // Periodic check every 5 seconds while focused to catch changes from notification shade
            const interval = setInterval(refreshSystemStates, 5000);
            return () => clearInterval(interval);
        }
    }, [isFocused, refreshSystemStates]);

    React.useEffect(() => {
        let unsubscribe: (() => void) | undefined;
        
        try {
            // Check if NetInfo is available and linked
            unsubscribe = NetInfo.addEventListener(state => {
                const isWifiOn = state.type === 'wifi';
                
                setLocalLocation(prev => {
                    if (prev.wifi_assisted_location !== isWifiOn) {
                        const newState = { ...prev, wifi_assisted_location: isWifiOn };
                        
                        setTimeout(() => {
                            const apiPayload = {
                                background_tracking: newState.background_tracking ? 1 : 0,
                                high_accuracy_mode: newState.high_accuracy_mode ? 1 : 0,
                                wifi_assisted_location: newState.wifi_assisted_location ? 1 : 0,
                                battery_saver_mode: newState.battery_saver_mode ? 1 : 0,
                                location_history: newState.location_history ? 1 : 0,
                            };
                            dispatch(setLocalSettings({ category: 'location', settings: apiPayload }));
                            dispatch(updateSettingsRequest({ category: 'location', settings: apiPayload }));
                        }, 0);
                        
                        return newState;
                    }
                    return prev;
                });
            });
        } catch (e) {
            console.log('NetInfo native module not linked yet. Please rebuild the app.');
        }

        return () => {
            if (unsubscribe) unsubscribe();
        };
    }, [dispatch]);

    React.useEffect(() => {
        const subscription = AppState.addEventListener('change', nextAppState => {
            if (nextAppState === 'active' && isFocused) {
                refreshSystemStates();
            }
        });

        return () => subscription.remove();
    }, [isFocused, refreshSystemStates]);

    const openSystemSetting = React.useCallback(async (type: 'wifi' | 'location' | 'battery') => {
        if (Platform.OS === 'android') {
            const intentActions = {
                wifi: 'android.settings.WIFI_SETTINGS',
                location: 'android.settings.LOCATION_SOURCE_SETTINGS',
                battery: 'android.settings.BATTERY_SAVER_SETTINGS',
            };
            
            try {
                // @ts-ignore
                if (Linking.sendIntent) {
                    // @ts-ignore
                    await Linking.sendIntent(intentActions[type]);
                } else {
                    await Linking.openSettings();
                }
            } catch (e) {
                console.log('Error opening specific setting, falling back to general:', e);
                await Linking.openSettings();
            }
        } else {
            // iOS: Direct deep links to settings sub-pages are mostly restricted/private
            await Linking.openSettings();
        }
    }, []);

    const toggleSetting = React.useCallback(async (setting: keyof typeof localLocation) => {
        // System-linked settings: show an alert then open the relevant system settings page.
        if (setting === 'high_accuracy_mode') {
            Alert.alert(
                'High Accuracy Mode',
                'This controls your phone\'s location accuracy. Would you like to open location settings?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Open Settings', onPress: () => openSystemSetting('location') }
                ]
            );
            return;
        }
        if (setting === 'wifi_assisted_location') {
            Alert.alert(
                'Wi-Fi Assisted Location',
                'This uses your phone\'s Wi-Fi to improve location accuracy. Would you like to open Wi-Fi settings?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Open Settings', onPress: () => openSystemSetting('wifi') }
                ]
            );
            return;
        }
        if (setting === 'battery_saver_mode') {
            const isCurrentlyOn = localLocation.battery_saver_mode;
            Alert.alert(
                'Battery Saver Mode',
                isCurrentlyOn
                    ? 'Battery Saver is currently ON. Would you like to open battery settings to turn it off?'
                    : 'Battery Saver is currently OFF. Would you like to open battery settings to turn it on?',
                [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Open Settings', onPress: () => openSystemSetting('battery') }
                ]
            );
            return;
        }

        const nextVal = !localLocation[setting];
        
        // Handle side effects for app-controlled settings
        if (nextVal && setting === 'background_tracking') {
            const granted = await requestBackgroundLocationPermission();
            if (!granted) {
                Alert.alert(
                    'Permission Required',
                    'To enable background tracking, please grant "Allow all the time" location permission in your phone settings.',
                    [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Open Settings', onPress: () => Linking.openSettings() }
                    ]
                );
                return;
            }
        }

        const updatedLocal = { ...localLocation, [setting]: nextVal };
        setLocalLocation(updatedLocal);

        const apiPayload: any = {
            background_tracking: updatedLocal.background_tracking ? 1 : 0,
            high_accuracy_mode: updatedLocal.high_accuracy_mode ? 1 : 0,
            wifi_assisted_location: updatedLocal.wifi_assisted_location ? 1 : 0,
            battery_saver_mode: updatedLocal.battery_saver_mode ? 1 : 0,
            location_history: updatedLocal.location_history ? 1 : 0,
        };

        dispatch(setLocalSettings({ category: 'location', settings: apiPayload }));
        dispatch(updateSettingsRequest({ category: 'location', settings: apiPayload }));
    }, [localLocation, dispatch, openSystemSetting]);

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
                    <Text style={styles.headerTitle}>Location</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.contentContainer}>
                    
                    {/* Status Card */}
                    <View style={styles.statusCard}>
                        <View style={styles.statusLeft}>
                            <View style={[styles.statusIconContainer, !localLocation.high_accuracy_mode && { backgroundColor: '#EF4444' }]}>
                                <Image source={require('../../assets/images/location.png')} style={styles.statusIcon} />
                            </View>
                            <View style={styles.statusTextContainer}>
                                <Text style={styles.statusTitle}>
                                    {localLocation.high_accuracy_mode ? 'Location Active' : 'Location Inactive'}
                                </Text>
                                <Text style={styles.statusSubtitle}>
                                    {localLocation.high_accuracy_mode ? 'GPS signal: Strong' : 'GPS signal: None'}
                                    {localLocation.batteryLevel > 0 && ` • Battery: ${localLocation.batteryLevel}%`}
                                </Text>
                            </View>
                            <View style={localLocation.high_accuracy_mode ? styles.greenDotContainer : styles.redDotContainer}>
                                <View style={localLocation.high_accuracy_mode ? styles.greenDot : styles.redDot} />
                            </View>
                        </View>
                    </View>

                    <SettingItem
                        icon={require('../../assets/images/send-2.png')}
                        title="Background Tracking"
                        subtitle="Track location even when app is closed"
                        value={localLocation.background_tracking}
                        onToggle={() => toggleSetting('background_tracking')}
                    />
                    
                    <SettingItem
                        icon={require('../../assets/images/location.png')}
                        title="High Accuracy"
                        subtitle="Use GPS + Wi-Fi for precise location"
                        value={localLocation.high_accuracy_mode}
                        onToggle={() => toggleSetting('high_accuracy_mode')}
                        systemLinked={true}
                    />

                    <SettingItem
                        icon={require('../../assets/images/wifi.png')}
                        title="Wifi Assisted"
                        subtitle="Use nearby Wi-Fi for better accuracy"
                        value={localLocation.wifi_assisted_location}
                        onToggle={() => toggleSetting('wifi_assisted_location')}
                        systemLinked={true}
                    />

                    <SettingItem
                        icon={require('../../assets/images/battery-empty.png')}
                        title="Battery Saver"
                        subtitle={localLocation.battery_saver_mode ? 'System power save is ON' : 'Tap to open battery settings'}
                        value={localLocation.battery_saver_mode}
                        onToggle={() => toggleSetting('battery_saver_mode')}
                        systemLinked={true}
                    />

                    <SettingItem
                        icon={require('../../assets/images/clock.png')}
                        title="Location History"
                        subtitle="Save your location history for safety reports"
                        value={localLocation.location_history}
                        onToggle={() => toggleSetting('location_history')}
                    />
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};
