import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, Alert, ActivityIndicator } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { RootStackParamList } from '../../navigation/types';
import { styles } from './AddNewContactStyle';
import { Background } from '../../component/background';
import { Header } from '../../component/Header';
import { verticalScale } from '../../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addTrustedContactRequest, updateTrustedContactRequest, resetActivitySuccess, setUserLocation } from '../../store/slices/activitySlice';
import { RootState } from '../../store/rootReducer';
import { CountryModal, Country, countries } from '../../component/CountryModal';
import Toast from 'react-native-toast-message';

type AddNewContactNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AddNewContact'>;

export const AddNewContact = (): React.JSX.Element => {
    const navigation = useNavigation<AddNewContactNavigationProp>();
    const dispatch = useDispatch();
    const { loading, error, addContactSuccess, updateSuccess } = useSelector((state: RootState) => state.activity);
    const route = useRoute<any>();
    const fromContact = route?.params?.fromContact;
    const contactData = route?.params?.contactData;

    const extractPhone = (fullPhone: string) => {
        if (!fullPhone) return { code: '+61', number: '', country: undefined };

        const sortedCountries = [...countries].sort((a, b) => b.code.length - a.code.length);

        for (const country of sortedCountries) {
            if (fullPhone.startsWith(country.code)) {
                return {
                    code: country.code,
                    number: fullPhone.slice(country.code.length).trim(),
                    country: country
                };
            }
        }

        if (fullPhone.startsWith('+')) {
            const match = fullPhone.match(/^(\+\d{1,4})\s*(.*)$/);
            if (match) {
                return { code: match[1], number: match[2], country: undefined };
            }
        }
        return { code: '+61', number: fullPhone, country: undefined };
    };

    const initialPhoneParts = extractPhone(contactData?.phone);

    const [name, setName] = useState(contactData?.name || '');
    const [phone, setPhone] = useState(initialPhoneParts.number);
    const [email, setEmail] = useState(contactData?.email || '');
    const [notifyWarning, setNotifyWarning] = useState(contactData ? contactData.alert_levels?.includes('warning') : true);
    const [notifyEmergency, setNotifyEmergency] = useState(contactData ? contactData.alert_levels?.includes('emergency') : true);
    const [isModalVisible, setIsModalVisible] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState<Country>(
        initialPhoneParts.country || {
            name: 'Australia',
            code: initialPhoneParts.code,
            flag: '🇦🇺',
        }
    );

    useEffect(() => {
        if (addContactSuccess || updateSuccess) {
            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: contactData ? 'Contact Updated Successfully!' : 'Contact Added Successfully!'
            });
            dispatch(resetActivitySuccess());
            setTimeout(() => {
                navigation.goBack();
            }, 2000);
        }
    }, [addContactSuccess, updateSuccess, navigation, dispatch, contactData]);

    useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error
            });
        }
    }, [error]);

    const handleBack = () => {
        navigation.goBack();
    };

    const handleSave = () => {
        if (!name.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Please enter a name'
            });
            return;
        }
        if (!phone.trim()) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Please enter a phone number'
            });
            return;
        }

        const alertLevels = [];
        if (notifyWarning) alertLevels.push('warning');
        if (notifyEmergency) alertLevels.push('emergency');

        if (alertLevels.length === 0) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: 'Please select at least one alert level'
            });
            return;
        }

        const payload: any = {
            name: name.trim(),
            phone: `${selectedCountry.code}${phone}`,
            alert_levels: alertLevels,
        };

        if (email.trim()) {
            payload.email = email.trim();
        }

        if (contactData?.id) {
            dispatch(updateTrustedContactRequest({ id: contactData.id, data: payload }));
        } else {
            dispatch(addTrustedContactRequest(payload));
        }
    };

    const CustomSwitch = ({ value, onToggle }: { value: boolean, onToggle: () => void }) => (
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onToggle}
            style={[styles.switchTrack, !value && styles.switchTrackOff]}
        >
            <View style={[styles.switchThumb, !value && styles.switchThumbOff]} />
        </TouchableOpacity>
    );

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
                        <Header handleBack={handleBack} fromContact={fromContact} />

                        <Text style={styles.title}>{contactData ? 'Edit Contact' : 'Add Contact'}</Text>
                        <Text style={styles.subtitle}>{contactData ? 'Update the details of your trusted contact.' : 'Enter the details of someone you trust.'}</Text>

                        <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Name</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="Enter contact name"
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                    value={name}
                                    onChangeText={setName}
                                />
                            </View>
                        </View>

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
                                        style={styles.dropdownIcon}
                                    />
                                </TouchableOpacity>
                                <View style={styles.phoneInputContainer}>
                                    <TextInput
                                        style={styles.textInput}
                                        placeholder="(555) 123-4567"
                                        placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                        value={phone}
                                        onChangeText={setPhone}
                                        keyboardType="phone-pad"
                                    />
                                </View>
                            </View>
                        </View>

                        {/* <View style={styles.inputWrapper}>
                            <Text style={styles.inputLabel}>Email Address</Text>
                            <View style={styles.inputContainer}>
                                <TextInput
                                    style={styles.textInput}
                                    placeholder="example@gmail.com"
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                    value={email}
                                    onChangeText={setEmail}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                />
                            </View>
                        </View> */}

                        <View style={styles.toggleContainer}>
                            <View style={[styles.toggleRow, styles.toggleRowBorder]}>
                                <Text style={styles.toggleLabel}>Notify on Warning</Text>
                                <CustomSwitch
                                    value={notifyWarning}
                                    onToggle={() => setNotifyWarning(!notifyWarning)}
                                />
                            </View>
                            <View style={styles.toggleRow}>
                                <Text style={styles.toggleLabel}>Notify on Emergency</Text>
                                <CustomSwitch
                                    value={notifyEmergency}
                                    onToggle={() => setNotifyEmergency(!notifyEmergency)}
                                />
                            </View>
                        </View>

                        <TouchableOpacity
                            style={styles.btnContinue}
                            onPress={handleSave}
                            activeOpacity={0.7}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.btnContinueText}>{contactData ? 'Update Contact' : 'Save Contact'}</Text>
                            )}
                        </TouchableOpacity>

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
