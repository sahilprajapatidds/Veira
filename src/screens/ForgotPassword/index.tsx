import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image, TextInput, ScrollView, KeyboardAvoidingView, Platform, Alert, ActivityIndicator, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Background } from '../../component/background';
import { verticalScale } from '../../utils/responsive';
import { forgotPasswordApi } from '../../api/services/authService';
import { styles } from './style';
import Toast from 'react-native-toast-message';

export const ForgotPassword = () => {
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);

    const handleReset = async () => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim() || !emailRegex.test(email)) {
            Toast.show({
                type: 'error',
                text1: 'Validation Error',
                text2: 'Please enter a valid email address'
            });
            return;
        }

        setLoading(true);
        try {
            const response = await forgotPasswordApi(email.trim());
            setLoading(false);
            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'If an account exists for this email, you will receive a password reset link shortly.'
            });
            setTimeout(() => {
                navigation.navigate('Login' as never);
            }, 2500);
        } catch (error: any) {
            setLoading(false);
            const errorMessage = error?.response?.data?.message || 'Something went wrong. Please try again.';
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: errorMessage
            });
        }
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
                        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7}>
                            <Image source={require('../../assets/images/back.png')} style={styles.backIcon} />
                        </TouchableOpacity>

                        <Text style={styles.title}>Forgot Password</Text>
                        <Text style={styles.subtitle}>Enter your email address to receive a reset link</Text>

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

                        <TouchableOpacity style={styles.btnReset} onPress={handleReset} activeOpacity={0.7} disabled={loading}>
                            {loading ? (
                                <ActivityIndicator size="small" color="#FFFFFF" />
                            ) : (
                                <Text style={styles.btnResetText}>Send Reset Link</Text>
                            )}
                        </TouchableOpacity>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};
