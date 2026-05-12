import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StatusBar, TouchableOpacity, Image, Vibration, Animated, Easing, StyleSheet } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { sendSosRequest, setUserLocation } from '../../store/slices/activitySlice';
import { RootState } from '../../store/rootReducer';
import { getCurrentLocation, requestLocationPermission } from '../../utils/location';
import { horizontalScale, verticalScale } from '../../utils/responsive';

export const EmergencyAlertScreen = () => {
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const dispatch = useDispatch();
    const { currentActivity, userLocation } = useSelector((state: RootState) => state.activity);
    const { sos } = useSelector((state: RootState) => state.settings);
    
    const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';

    const [timeLeft, setTimeLeft] = useState(Number(sos?.sos_countdown ?? 5));
    const [isCancelled, setIsCancelled] = useState(false);
    
    const pulseAnim = useRef(new Animated.Value(1)).current;
    const ringAnim1 = useRef(new Animated.Value(0)).current;
    const ringAnim2 = useRef(new Animated.Value(0)).current;
    const alarmSoundRef = useRef<any>(null);

    const isRemote = route.params?.isRemote || false;
    const remoteMessage = route.params?.message || '';

    // Sound Setup
    useEffect(() => {
        let alarmSound: any = null;
        try {
            const Sound = require('react-native-sound');
            if (Sound && isTruthy(sos?.sound_alarm)) {
                alarmSound = new Sound('alarm.wav', Sound.MAIN_BUNDLE, (error: any) => {
                    if (error) {
                        console.log('[SOS] Failed to load sound:', error);
                        return;
                    }
                    alarmSound.setVolume(1.0);
                    alarmSound.setNumberOfLoops(-1);
                    alarmSound.play();
                });
                alarmSoundRef.current = alarmSound;
            }
        } catch (e) {
            console.log('[SOS] Sound setup error:', e);
        }

        return () => {
            if (alarmSound) {
                alarmSound.stop();
                alarmSound.release();
            }
        };
    }, []);

    // Pulse & Ring Animations
    useEffect(() => {
        const createRing = (anim: Animated.Value, delay: number) => {
            return Animated.loop(
                Animated.sequence([
                    Animated.delay(delay),
                    Animated.parallel([
                        Animated.timing(anim, {
                            toValue: 1,
                            duration: 2000,
                            easing: Easing.out(Easing.ease),
                            useNativeDriver: true,
                        }),
                        Animated.timing(anim, {
                            toValue: 0,
                            duration: 0,
                            delay: 2000,
                            useNativeDriver: true,
                        })
                    ])
                ])
            );
        };

        const pulse = Animated.loop(
            Animated.sequence([
                Animated.timing(pulseAnim, {
                    toValue: 1.1,
                    duration: 800,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
                Animated.timing(pulseAnim, {
                    toValue: 1,
                    duration: 800,
                    easing: Easing.inOut(Easing.ease),
                    useNativeDriver: true,
                }),
            ])
        );

        const r1 = createRing(ringAnim1, 0);
        const r2 = createRing(ringAnim2, 1000);

        pulse.start();
        r1.start();
        r2.start();

        return () => {
            pulse.stop();
            r1.stop();
            r2.stop();
        };
    }, []);

    // Countdown & SOS Trigger
    useEffect(() => {
        if (isCancelled) {
            Vibration.cancel();
            return;
        }

        if (timeLeft <= 0) {
            const triggerSOS = async () => {
                if (currentActivity?.id) {
                    let location = userLocation || { lat: 21.221479, long: 72.813392 };
                    try {
                        const hasPermission = await requestLocationPermission();
                        if (hasPermission) {
                            location = await getCurrentLocation();
                            dispatch(setUserLocation(location));
                        }
                    } catch (e) {}

                    dispatch(sendSosRequest({
                        activityId: currentActivity.id,
                        location: location
                    }));
                }
            };
            triggerSOS();
            return;
        }

        if (isTruthy(sos?.vibration_feedback)) Vibration.vibrate(500);

        const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
        return () => clearInterval(timer);
    }, [timeLeft, isCancelled]);

    const handleCancel = () => {
        setIsCancelled(true);
        Vibration.cancel();
        if (alarmSoundRef.current) alarmSoundRef.current.stop();
        
        if (navigation.canGoBack()) {
            navigation.goBack();
        } else {
            navigation.navigate('MainTabs');
        }
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
            
            <View style={styles.header}>
                <Text style={styles.alertTitle}>{isRemote ? 'SOS RECEIVED' : 'EMERGENCY ALERT'}</Text>
                <Text style={styles.alertSubtitle}>
                    {isRemote ? remoteMessage : (timeLeft > 0 ? `Sending SOS in ${timeLeft}s...` : 'SOS Signal Active')}
                </Text>
            </View>

            <View style={styles.centerContent}>
                {/* Animated Rings */}
                <Animated.View style={[styles.ring, { transform: [{ scale: ringAnim1.interpolate({ inputRange: [0, 1], outputRange: [1, 2.5] }) }], opacity: ringAnim1.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }) }]} />
                <Animated.View style={[styles.ring, { transform: [{ scale: ringAnim2.interpolate({ inputRange: [0, 1], outputRange: [1, 2.5] }) }], opacity: ringAnim2.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }) }]} />

                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                    <TouchableOpacity 
                        style={styles.cancelBtn} 
                        activeOpacity={0.9}
                        onPress={handleCancel}
                    >
                        <Text style={styles.cancelText}>CANCEL</Text>
                        <Text style={styles.cancelSubtext}>Tap to stop alarm</Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Your live location is being shared with trusted contacts.</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#1a0000', // Deep emergency red
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: verticalScale(60),
    },
    header: {
        alignItems: 'center',
        marginTop: verticalScale(40),
    },
    alertTitle: {
        fontSize: 32,
        fontWeight: '900',
        color: '#ff4d4d',
        letterSpacing: 2,
        fontFamily: 'InstrumentSans-Bold',
    },
    alertSubtitle: {
        fontSize: 18,
        color: '#ffffff',
        marginTop: verticalScale(10),
        fontFamily: 'InstrumentSans-Medium',
        opacity: 0.8,
    },
    centerContent: {
        alignItems: 'center',
        justifyContent: 'center',
    },
    ring: {
        position: 'absolute',
        width: horizontalScale(180),
        height: horizontalScale(180),
        borderRadius: 100,
        borderWidth: 2,
        borderColor: '#ff4d4d',
    },
    cancelBtn: {
        width: horizontalScale(180),
        height: horizontalScale(180),
        borderRadius: 100,
        backgroundColor: '#ff4d4d',
        alignItems: 'center',
        justifyContent: 'center',
        elevation: 20,
        shadowColor: '#ff0000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 15,
    },
    cancelText: {
        fontSize: 24,
        fontWeight: '800',
        color: '#ffffff',
        fontFamily: 'InstrumentSans-Bold',
    },
    cancelSubtext: {
        fontSize: 12,
        color: '#ffffff',
        marginTop: 4,
        fontFamily: 'InstrumentSans-Regular',
        opacity: 0.9,
    },
    footer: {
        paddingHorizontal: horizontalScale(40),
    },
    footerText: {
        fontSize: 14,
        color: '#ffffff',
        textAlign: 'center',
        fontFamily: 'InstrumentSans-Regular',
        opacity: 0.6,
        lineHeight: 20,
    },
});
