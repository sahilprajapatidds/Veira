import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { styles } from './style';
import { Background } from '../../component/background';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import Toast from 'react-native-toast-message';
import { loginRequest } from '../../store/actions/authActions';
import { getFCMToken } from '../../utils/fcm';
import { useIsFocused } from '@react-navigation/native';
import { useAppContext } from '../../context/AppContext';

type CreateAccountNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CreateAccount'>;

export const CreateAccount = () => {
    const navigation = useNavigation<CreateAccountNavigationProp>();
    const dispatch = useDispatch();
    const isFocused = useIsFocused();
    const { isAuthenticated, user, loading: authLoading, error } = useSelector((state: RootState) => state.auth);
    const { setIsCompleted } = useAppContext();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [agreed, setAgreed] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isFocused && isAuthenticated && user) {
            console.log('Login Successful from CreateAccount - User Data:', user);
            setIsCompleted(true);
            navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs' }],
            });
        }
    }, [isFocused, isAuthenticated, user, navigation, setIsCompleted]);

    useEffect(() => {
        if (isFocused && error) {
            Toast.show({
                type: 'error',
                text1: 'Login Error',
                text2: error
            });
            // Reset auth status so the error doesn't persist
            const { resetAuthStatus } = require('../../store/actions/authActions');
            dispatch(resetAuthStatus());
        }
    }, [isFocused, error, dispatch]);

    const handleContinue = async () => {
        if (!agreed) {
            Toast.show({
                type: 'error',
                text1: 'Please agree to the Terms of Service & Privacy Policy.'
            });
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim() || !emailRegex.test(email.trim())) {
            Toast.show({
                type: 'error',
                text1: 'Please enter a valid email address'
            });
            return;
        }

        if (!password.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Please enter your password'
            });
            return;
        }

        if (password.length < 6) {
            Toast.show({
                type: 'error',
                text1: 'Password must be at least 6 characters'
            });
            return;
        }

        const fcmToken = await getFCMToken();
        const payload: any = {
            email: email.trim(),
            password: password,
        };

        if (fcmToken) {
            payload.fcm_token = fcmToken;
        }

        console.log('Dispatching Login Request from CreateAccount:', payload);
        dispatch(loginRequest(payload));
    };

    const handleBack = () => {
        navigation.goBack();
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
                    <ScrollView contentContainerStyle={styles.contentContainer} keyboardShouldPersistTaps="handled">

                        <Text style={styles.title}>Login</Text>
                        <Text style={styles.subtitle}>Enter your details to continue</Text>

                        {/* Email Address */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>email address</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Enter your email address"
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        {/* Password */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Password</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Enter your password"
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry
                                />
                            </View>
                            <TouchableOpacity
                                style={{ alignSelf: 'flex-end', marginTop: verticalScale(10) }}
                                onPress={() => navigation.navigate('ForgotPassword')}
                            >
                                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Terms Checkbox */}
                        <View style={styles.termsContainer}>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setAgreed(!agreed)}
                                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                            >
                                <View style={[styles.checkbox, agreed && { borderColor: '#F66390' }]}>
                                    {agreed && (
                                        <Image
                                            source={require('../../assets/images/tick.png')}
                                            style={styles.checkboxTick}
                                        />
                                    )}
                                </View>
                            </TouchableOpacity>
                            <Text style={styles.termsText} onPress={() => setAgreed(!agreed)}>
                                By continuing you agree to our <Text style={styles.linkText}>Teams of Services</Text> and <Text style={styles.linkText}>Privacy Policy</Text>
                            </Text>
                        </View>

                        <TouchableOpacity style={styles.btnContinue} onPress={() => handleContinue()} activeOpacity={0.7} disabled={authLoading}>
                            {authLoading ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Text style={styles.btnContinueText}>Continue</Text>
                            )}
                        </TouchableOpacity>

                        <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: verticalScale(20) }}>
                            <Text
                                style={{
                                    fontFamily: 'Outfit-Regular',
                                    fontSize: horizontalScale(14),
                                    color: 'rgba(0, 0, 0, 0.6)',
                                }}
                            >
                                Don’t have an account?{' '}
                            </Text>

                            <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                                <Text
                                    style={{
                                        fontFamily: 'Outfit-Bold',
                                        fontSize: horizontalScale(14),
                                        color: '#F66390',
                                    }}
                                >
                                    Register
                                </Text>
                            </TouchableOpacity>
                        </View>

                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};
