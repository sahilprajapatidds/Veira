import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { Background } from '../../component/background';
import { RootState } from '../../store/rootReducer';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';
import { registerRequest, loginRequest, resetAuthStatus } from '../../store/actions/authActions';
import { getFCMToken } from '../../utils/fcm';
import { styles } from './style';
import Toast from 'react-native-toast-message';
import { useAppContext } from '../../context/AppContext';

type LoginScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

export const Login = () => {
    const navigation = useNavigation<LoginScreenNavigationProp>();
    const dispatch = useDispatch();
    const { user, isAuthenticated, isProfileCompleted, loading, error } = useSelector((state: RootState) => state.auth);
    const { setIsCompleted } = useAppContext();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');

    const isFocused = useIsFocused();

    useEffect(() => {
        if (isFocused && isAuthenticated && user) {
            console.log('Login Successful - User Data:', user);
            // Navigate directly to Home Screen as per new flow
            setIsCompleted(true);
            navigation.reset({
                index: 0,
                routes: [{ name: 'MainTabs' }],
            });
        }
    }, [isFocused, isAuthenticated, user, navigation, setIsCompleted]);

    useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Login Error',
                text2: error
            });
            dispatch(resetAuthStatus());
        }
    }, [error, dispatch]);

    const handleContinue = async () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim() || !emailRegex.test(email.trim())) {
            Toast.show({
                type: 'error',
                text1: 'Validation Error',
                text2: 'Please enter a valid email address'
            });
            return;
        }

        if (!password.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Validation Error',
                text2: 'Please enter your password'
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

                        <TouchableOpacity
                            onPress={handleBack} activeOpacity={0.7}>
                            <Image
                                source={require('../../assets/images/back.png')}
                                style={styles.backIcon}
                            />
                        </TouchableOpacity>

                        <Text style={styles.title}>Welcome Back</Text>
                        <Text style={styles.subtitle}>Enter your details to login</Text>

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

                        <TouchableOpacity style={styles.btnContinue} onPress={handleContinue} activeOpacity={0.7} disabled={loading}>
                            {loading ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Text style={styles.btnContinueText}>Login</Text>
                            )}
                        </TouchableOpacity>

                        <View style={styles.footer}>
                            <Text style={styles.footerText}>Don't have an account? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('CreateAccount')}>
                                <Text style={styles.signUpText}>Sign Up</Text>
                            </TouchableOpacity>
                        </View>

                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};
