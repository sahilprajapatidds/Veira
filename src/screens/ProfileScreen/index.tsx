import React, { useState, useEffect } from 'react';
import { launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { View, Text, StatusBar, TouchableOpacity, Image, TextInput, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { Background } from '../../component/background';
import { styles } from './styles';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { updateProfileRequest, getMeRequest, resetAuthStatus } from '../../store/actions/authActions';
import { RootState } from '../../store/rootReducer';
import { CountryModal, Country, countries } from '../../component/CountryModal';
import { verifyMobileApi } from '../../api/services/authService';
import Toast from 'react-native-toast-message';

export const ProfileScreen = () => {
    const navigation = useNavigation();
    const dispatch = useDispatch();
    const { user, loading, profileSuccess, error } = useSelector((state: RootState) => state.auth);

    const [name, setName] = useState(user?.name || '');
    const [email, setEmail] = useState(user?.email || '');
    const [phone, setPhone] = useState(user?.phone || '');
    const [selectedImage, setSelectedImage] = useState<any>(null);

    // Country Modal state
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState<Country>({
        name: 'Australia',
        code: '+61',
        flag: '🇦🇺',
    });



    useEffect(() => {
        dispatch(getMeRequest());
    }, [dispatch]);

    useEffect(() => {
        if (user) {
            setName(user.name || '');
            setEmail(user.email || '');

            // Re-parse phone number for country code extraction
            const fetchedPhone = user.phone || '';
            const sortedCountries = [...countries].sort((a, b) => b.code.length - a.code.length);
            const matchedCountry = sortedCountries.find(c => fetchedPhone.startsWith(c.code));

            if (matchedCountry) {
                setPhone(fetchedPhone.slice(matchedCountry.code.length).trim());
                setSelectedCountry(matchedCountry);
            } else {
                setPhone(fetchedPhone);
            }
        }
    }, [user]);

    useEffect(() => {
        if (profileSuccess) {
            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Profile updated successfully!'
            });
            dispatch(resetAuthStatus());
        }
    }, [profileSuccess, dispatch]);

    useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error
            });
        }
    }, [error]);

    const handlePickImage = () => {
        Alert.alert(
            'Select Profile Picture',
            'Choose an option',
            [
                {
                    text: 'Take Photo',
                    onPress: () => {
                        launchCamera({ mediaType: 'photo', cameraType: 'front' }, (response) => {
                            if (response.didCancel) {
                                console.log('User cancelled camera picker');
                            } else if (response.errorCode) {
                                Toast.show({
                                    type: 'error',
                                    text1: 'Camera Error',
                                    text2: response.errorMessage || 'Camera is not available (Simulators do not support the camera).'
                                });
                            } else if (response.assets && response.assets.length > 0) {
                                setSelectedImage(response.assets[0]);
                            }
                        });
                    }
                },
                {
                    text: 'Choose from Gallery',
                    onPress: () => {
                        launchImageLibrary({ mediaType: 'photo' }, (response) => {
                            if (response.didCancel) {
                                console.log('User cancelled gallery picker');
                            } else if (response.errorCode) {
                                Toast.show({
                                    type: 'error',
                                    text1: 'Gallery Error',
                                    text2: response.errorMessage || 'Gallery is not available.'
                                });
                            } else if (response.assets && response.assets.length > 0) {
                                setSelectedImage(response.assets[0]);
                            }
                        });
                    }
                },
                {
                    text: 'Cancel',
                    style: 'cancel'
                }
            ]
        );
    };

    const handleSave = () => {
        if (!name || !email || !phone) {
            Toast.show({
                type: 'error',
                text1: 'Validation Error',
                text2: 'Please fill all fields'
            });
            return;
        }

        const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        if (!emailRegex.test(email.trim())) {
            Toast.show({
                type: 'error',
                text1: 'Validation Error',
                text2: 'Please enter a valid email address'
            });
            return;
        }

        const formattedPhone = `${selectedCountry.code}${phone}`;

        let payload: any = { name, email, phone: formattedPhone };
        if (selectedImage) {
            payload.avatar = {
                uri: selectedImage.uri,
                type: selectedImage.type || 'image/jpeg',
                name: selectedImage.fileName || 'avatar.jpg',
            };
        }

        dispatch(updateProfileRequest(payload));
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer} pointerEvents="none">
                    <Background />
                </View>

                {/* Header Container */}
                <View style={styles.headerWrapper}>
                    <TouchableOpacity style={{ marginRight: horizontalScale(20) }} onPress={() => navigation.goBack()}>
                        <Image source={require('../../assets/images/back.png')} style={styles.backIcon} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Profile</Text>
                </View>

                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ flexGrow: 1 }}>
                    <View style={styles.contentContainer}>
                        {/* Avatar */}
                        <View style={styles.avatarContainer}>
                            <View style={styles.avatarBackground}>
                                <Image
                                    source={selectedImage ? { uri: selectedImage.uri } : (user?.avatar ? { uri: user.avatar } : require('../../assets/images/profile.png'))}
                                    style={(selectedImage || user?.avatar) ? { width: '100%', height: '100%', borderRadius: 100, resizeMode: 'cover' } : styles.profileIcon}
                                />
                            </View>
                            <TouchableOpacity style={styles.editAvatarButton} activeOpacity={0.8} onPress={handlePickImage}>
                                <Image source={require('../../assets/images/camera.png')} style={{
                                    width: horizontalScale(12),
                                    height: horizontalScale(12),
                                    resizeMode: 'contain',
                                }} />
                            </TouchableOpacity>
                        </View>

                        {/* Full Name Input */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Full Name</Text>
                            <TextInput
                                style={styles.inputBox}
                                value={name}
                                onChangeText={setName}
                                placeholderTextColor="#475569"
                            />
                        </View>

                        {/* Phone Number Input Row */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Phone Number</Text>
                            <View style={styles.phoneRow}>
                                <TouchableOpacity
                                    style={styles.countryCodeBox}
                                    activeOpacity={0.7}
                                    onPress={() => setIsModalVisible(true)}
                                >
                                    <Text style={styles.countryCodeText}>{selectedCountry.code}</Text>
                                    <Image source={require('../../assets/images/downArrow.png')} style={styles.chevronIcon} />
                                </TouchableOpacity>
                                <TextInput
                                    style={styles.phoneInput}
                                    value={phone}
                                    onChangeText={setPhone}
                                    keyboardType="phone-pad"
                                    placeholderTextColor="#475569"
                                />
                            </View>
                        </View>

                        {/* Email Input */}
                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Email</Text>
                            <TextInput
                                style={styles.inputBox}
                                value={email}
                                onChangeText={setEmail}
                                keyboardType="email-address"
                                placeholderTextColor="#475569"
                            />
                        </View>
                    </View>

                    {/* <View style={styles.bottomSpacer} /> */}

                    <View style={{ paddingHorizontal: 16, marginTop: "auto", marginBottom: verticalScale(25) }}>
                        {/* Save Button */}
                        <TouchableOpacity
                            style={[styles.saveButton, loading && { opacity: 0.7 }]}
                            activeOpacity={0.8}
                            onPress={handleSave}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.saveButtonText}>Save Changes</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </SafeAreaView>



            <CountryModal
                visible={isModalVisible}
                onClose={() => setIsModalVisible(false)}
                onSelect={(country) => setSelectedCountry(country)}
            />
        </View>
    );
};

