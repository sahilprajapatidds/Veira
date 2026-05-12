import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { Dropdown } from 'react-native-element-dropdown';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation, useIsFocused, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { Background } from '../../component/background';
import { RootState } from '../../store/rootReducer';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';
import { registerRequest, resetAuthStatus } from '../../store/actions/authActions';
import { getFCMToken } from '../../utils/fcm';
import { styles } from './style';
import Toast from 'react-native-toast-message';
import { CountryModal, Country } from '../../component/CountryModal';
import { sentOtpApi } from '../../api/services/authService';

type RegisterScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;

const SOCIAL_MEDIA_OPTIONS = [
    { label: 'Instagram', value: 'Instagram' },
    { label: 'Facebook', value: 'Facebook' },
    { label: 'Twitter', value: 'Twitter' },
    { label: 'LinkedIn', value: 'LinkedIn' },
    { label: 'Friend/Family', value: 'Friend/Family' },
    { label: 'Google', value: 'Google' },
    { label: 'Other', value: 'Other' },
];


export const Register = () => {
    const navigation = useNavigation<RegisterScreenNavigationProp>();
    const route = useRoute<RouteProp<RootStackParamList, 'Register'>>();
    const dispatch = useDispatch();
    const { user, isAuthenticated, isProfileCompleted, loading, error } = useSelector((state: RootState) => state.auth);

    const [email, setEmail] = useState(route.params?.email || '');
    const [name, setName] = useState('');
    const [phone, setPhone] = useState(route.params?.phone || '');
    const [password, setPassword] = useState(route.params?.password || '');
    const [confirmPassword, setConfirmPassword] = useState(route.params?.password || '');
    const [fromWhere, setFromWhere] = useState('');
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState<Country>({
        name: 'Australia',
        code: '+61',
        flag: '🇦🇺',
    });


    const isFocused = useIsFocused();



    useEffect(() => {
        if (isFocused && isAuthenticated && user) {
            console.log('Registration Successful - User Data:', user);
            // Show success toast before navigating
            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Successfully registered! Welcome to Veira.'
            });

            // Delay navigation to let the user see the toast
            const timer = setTimeout(() => {
                const fullPhone = `${selectedCountry.code}${phone}`;
                navigation.navigate('VerifyNumber', {
                    phoneNumber: `${selectedCountry.code} ${phone}`,
                    fullPhone: fullPhone,
                    requireOTP: true
                });
            }, 2000);

            return () => clearTimeout(timer);
        }
    }, [isFocused, isAuthenticated, user, isProfileCompleted, navigation]);

    useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error
            });
            dispatch(resetAuthStatus());
        }
    }, [error, dispatch]);

    // useEffect(() => {
    //     if (error) {
    //         Alert.alert('Registration Error', error);
    //     }
    // }, [error]);

    const handleContinue = async () => {
        if (!name.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Please enter your name'
            });
            return;
        }

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!email.trim() || !emailRegex.test(email.trim())) {
            Toast.show({
                type: 'error',
                text1: 'Please enter a valid email address'
            });
            return;
        }

        if (!phone.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Please enter your phone number'
            });
            return;
        }

        if (phone.trim().length !== 10) {
            Toast.show({
                type: 'error',
                text1: 'Phone number must be exactly 10 digits'
            });
            return;
        }

        if (!password) {
            Toast.show({
                type: 'error',
                text1: 'Please enter a password'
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

        if (password !== confirmPassword) {
            Toast.show({
                type: 'error',
                text1: 'Passwords do not match'
            });
            return;
        }

        const fcmToken = await getFCMToken();

        const payload: any = {
            name: name.trim(),
            email: email.trim(),
            phone: `${selectedCountry.code}${phone.trim()}`,
            password: password,
            password_confirmation: confirmPassword,
        };

        if (fromWhere.trim()) {
            payload.from_where = fromWhere.trim();
        }

        if (fcmToken) {
            payload.fcm_token = fcmToken;
        }

        dispatch(registerRequest(payload));

        // Also trigger the sent-otp API as requested
        try {
            await sentOtpApi({ phone: payload.phone });
            console.log('OTP trigger request sent for:', payload.phone);
        } catch (otpError) {
            console.log('Error triggering OTP during register:', otpError);
            // We don't block registration if OTP trigger fails here, 
            // as VerifyNumber screen has its own retry logic.
        }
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

                        <Text style={styles.title}>Join Veira</Text>
                        <Text style={styles.subtitle}>Enter your details to get started</Text>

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

                        {/* Your Name */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Your Name</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Enter your name"
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        </View>

                        {/* Phone Number */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Phone Number</Text>
                            <View style={styles.phoneRowContainer}>
                                <TouchableOpacity
                                    style={styles.countryCodeContainer}
                                    activeOpacity={0.7}
                                    onPress={() => setIsModalVisible(true)}
                                >
                                    <Text style={styles.countryCodeText}>{selectedCountry.code}</Text>
                                    <Image
                                        source={require('../../assets/images/downArrow.png')}
                                        style={[styles.dropdownIcon, { transform: [{ rotate: '0deg' }] }]}
                                    />
                                </TouchableOpacity>
                                <View style={styles.phoneInputContainer}>
                                    <TextInput
                                        style={[styles.textInput, route.params?.phone ? { opacity: 0.7 } : {}]}
                                        placeholder="(555) 123-4567"
                                        placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                        value={phone}
                                        onChangeText={setPhone}
                                        keyboardType="phone-pad"
                                        maxLength={10}
                                        editable={!route.params?.phone}
                                    />
                                </View>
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
                        </View>

                        {/* Confirm Password */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Confirm Password</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Confirm your password"
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                    value={confirmPassword}
                                    onChangeText={setConfirmPassword}
                                    secureTextEntry
                                />
                            </View>
                        </View>


                        {/* Dropdown - How did you hear... */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>How did you hear about Veira ?</Text>
                            <Dropdown
                                style={styles.dropdown}
                                placeholderStyle={styles.placeholderStyle}
                                selectedTextStyle={styles.selectedTextStyle}
                                iconStyle={styles.iconStyle}
                                containerStyle={styles.containerStyle}
                                itemTextStyle={styles.itemTextStyle}
                                data={SOCIAL_MEDIA_OPTIONS}
                                labelField="label"
                                valueField="value"
                                placeholder="Ex. Instagram"
                                value={fromWhere}
                                onChange={item => {
                                    setFromWhere(item.value);
                                }}
                                renderRightIcon={() => (
                                    <Image
                                        source={require('../../assets/images/downArrow.png')}
                                        style={styles.iconStyle}
                                    />
                                )}
                            />

                            <TouchableOpacity style={styles.btnContinue} onPress={handleContinue} activeOpacity={0.7} disabled={loading}>


                                {loading ? (
                                    <ActivityIndicator size="small" color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.btnContinueText}>Continue</Text>
                                )}
                            </TouchableOpacity>
                        </View>


                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>


            <CountryModal
                visible={isModalVisible}
                onClose={() => setIsModalVisible(false)}
                onSelect={(country) => setSelectedCountry(country)}
            />
        </View>
    );
};
