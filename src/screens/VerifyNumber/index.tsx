import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute, RouteProp, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { RootStackParamList } from '../../navigation/types';
import { RootState } from '../../store/rootReducer';
import { verifyOtpRequest, resetAuthStatus } from '../../store/actions/authActions';
import { getFCMToken } from '../../utils/fcm';
import { styles } from './style';
import { Background } from '../../component/background';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { Header } from '../../component/Header';
import { SafeAreaView } from 'react-native-safe-area-context';
import { verifyMobileApi, sentOtpApi } from '../../api/services/authService';
import { getMeRequest } from '../../store/actions/authActions';
import Toast from 'react-native-toast-message';

type VerifyNumberRouteProp = RouteProp<RootStackParamList, 'VerifyNumber'>;
type VerifyNumberNavigationProp = NativeStackNavigationProp<RootStackParamList, 'VerifyNumber'>;

export const VerifyNumber = () => {
    const navigation = useNavigation<VerifyNumberNavigationProp>();
    const route = useRoute<VerifyNumberRouteProp>();
    const dispatch = useDispatch();
    const { user, isAuthenticated, loading: reduxLoading, error: reduxError } = useSelector((state: RootState) => state.auth);
    const { isProfileCompleted } = useSelector((state: RootState) => state.auth);
    const { phoneNumber, fullPhone, requireOTP } = route.params || { phoneNumber: '+91 0000000000', fullPhone: '+910000000000', requireOTP: false };
    const [code, setCode] = useState('');
    const inputRef = useRef<TextInput>(null);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(60);
    const [otpVerified, setOtpVerified] = useState(false);
    const isFocused = useIsFocused();

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [timer]);

    useEffect(() => {
        if (reduxError) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Please check the OTP and try again'
            });
            dispatch(resetAuthStatus());
        }
    }, [reduxError, dispatch]);

    // Watch for successful OTP verification
    useEffect(() => {
        if (isAuthenticated && !reduxLoading && !reduxError && code.length === 6 && !otpVerified) {
            // This suggests verifyOtpRequest might have succeeded
            // We'll set a flag to allow navigation
            setOtpVerified(true);
        }
    }, [isAuthenticated, reduxLoading, reduxError]);

    useEffect(() => {
        if (isFocused && isAuthenticated && user) {
            // If requireOTP is true, wait until otpVerified is true
            if (requireOTP && !otpVerified) {
                return;
            }

            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: isProfileCompleted ? 'Logged in successfully!' : 'Phone verified successfully!'
            });

            const timer = setTimeout(() => {
                // If we came from register or profile is completed, go to AddContact
                if (isProfileCompleted || requireOTP) {
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'AddContact' }],
                    });
                } else {
                    navigation.reset({
                        index: 0,
                        routes: [{ 
                            name: 'Register',
                            params: { phone: fullPhone }
                        }],
                    });
                }
            }, 1500);

            return () => clearTimeout(timer);
        }
    }, [isFocused, isAuthenticated, user, isProfileCompleted, navigation, otpVerified]);

    const handleContinue = async () => {
        if (code.length !== 6) {
            Toast.show({
                type: 'error',
                // text1: 'Validation Error',
                text1: 'Please enter the 6-digit OTP'
            });
            return;
        }

        try {
            const fcmToken = await getFCMToken();

            dispatch(verifyOtpRequest({
                phone: fullPhone,
                otp: code,
                fcm_token: fcmToken
            }));
        } catch (error: any) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Something went wrong'
            });
        }
    };

    const handleBack = () => {
        navigation.goBack();
    };

    const handleResend = async () => {
        if (timer > 0 || loading) return;

        try {
            setLoading(true);
            const response = await sentOtpApi({ phone: fullPhone });
            setLoading(false);

            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'OTP sent successfully'
            });

            setTimer(60); // Reset timer
            setCode(''); // Clear old code
        } catch (error: any) {
            setLoading(false);
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error?.response?.data?.message || 'Failed to resend OTP'
            });
        }
    };

    const handleCellPress = () => {
        inputRef.current?.focus();
    };

    const renderOtpBoxes = () => {
        return [0, 1, 2, 3, 4, 5].map((index) => {
            const isFocused = code.length === index || (code.length === 6 && index === 5);
            return (
                <View
                    key={index}
                    style={[styles.otpBox, isFocused && styles.otpBoxFocused]}
                >
                    <Text style={styles.otpText}>{code[index] || ''}</Text>
                </View>
            );
        });
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

            <SafeAreaView style={{ flex: 1, marginTop: verticalScale(10) }}>
                <View style={[StyleSheet.absoluteFillObject, { zIndex: -1 }]} pointerEvents="none">
                    <Background />

                </View>

                <KeyboardAvoidingView
                    style={{ flex: 1 }}
                    behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                >
                    <View style={styles.contentContainer}>
                        <Header handleBack={handleBack} fromContact={true} />


                        <Text style={styles.title}>Verify your number</Text>
                        <Text style={styles.subtitle}>
                            We sent a 6-digit code to <Text style={styles.boldPhoneText}>{phoneNumber}</Text>
                        </Text>

                        {/* Hidden Input wrapped over visual boxes */}
                        <TouchableOpacity activeOpacity={1} onPress={handleCellPress} style={{ position: 'relative' }}>
                            <TextInput
                                ref={inputRef}
                                value={code}
                                onChangeText={(text) => {
                                    const numericText = text.replace(/[^0-9]/g, '');
                                    setCode(numericText.slice(0, 6));
                                }}
                                keyboardType="number-pad"
                                caretHidden={true}
                                textContentType="oneTimeCode"
                                autoFocus={true}
                                style={{
                                    position: 'absolute',
                                    opacity: 0,
                                    width: '100%',
                                    height: '100%',
                                    zIndex: 10
                                }}
                            />
                            <View style={styles.otpContainer} pointerEvents="none">
                                {renderOtpBoxes()}
                            </View>
                        </TouchableOpacity>

                        <View style={styles.resendContainer}>
                            <Text style={styles.resendText}>Resend Code in </Text>
                            {loading ? (
                                <ActivityIndicator size="small" color="#F66390" style={{ marginLeft: 5 }} />
                            ) : (
                                <TouchableOpacity
                                    disabled={timer > 0}
                                    onPress={handleResend}
                                    activeOpacity={0.7}
                                >
                                    <Text style={[styles.resendTimer, timer === 0 && { color: '#F66390', textDecorationLine: 'underline' }]}>
                                        {timer > 0 ? `${timer}s` : 'Now'}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>

                        {/* <View style={{ flex: 1 }} /> */}
                        <View style={{ marginTop: "auto", marginBottom: verticalScale(5) }} >

                            <TouchableOpacity activeOpacity={0.7} onPress={handleBack}>
                                <Text style={styles.editPhoneText}>Edit phone number</Text>
                            </TouchableOpacity>

                            <TouchableOpacity style={styles.btnContinue} onPress={handleContinue} activeOpacity={0.7} disabled={reduxLoading || code.length !== 6}>
                                {reduxLoading ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.btnContinueText}>Verify & Continue</Text>
                                )}
                            </TouchableOpacity>
                        </View>

                    </View>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};
