import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Image, StatusBar, StyleSheet, TextInput, ActivityIndicator, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import Toast from 'react-native-toast-message';
import { useNavigation } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { Background } from '../../component/background';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from './styles';
import { horizontalScale, verticalScale } from '../../utils/responsive';
import { startActivityRequest, fetchTrustedContactsRequest, setUserLocation } from '../../store/slices/activitySlice';
import { RootState } from '../../store/rootReducer';
import { requestLocationPermission, getCurrentLocation } from '../../utils/location';

type SetupActivityNavigationProp = NativeStackNavigationProp<RootStackParamList, 'SetupActivityScreen'>;

export const SetupActivityScreen = () => {
    const navigation = useNavigation<SetupActivityNavigationProp>();
    const dispatch = useDispatch();
    const { loading, isActivityRunning, error, trustedContacts } = useSelector((state: RootState) => state.activity);
    console.log('isActivityRunning =====>>>', isActivityRunning)
    const { user } = useSelector((state: RootState) => state.auth);

    const [selectedDuration, setSelectedDuration] = useState('30 minutes');
    const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
    const [activityName, setActivityName] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [startMessage, setStartMessage] = useState(user?.user_setting?.start_activity_message || "Hey, I'm going for a");

    const durations = ['15 minutes', '30 minutes', '1 hour', '2 hours', 'Unsure'];

    useEffect(() => {
        dispatch(fetchTrustedContactsRequest());
    }, [dispatch]);

    useEffect(() => {
        if (isActivityRunning && isSubmitting) {
            setIsSubmitting(false);
        }
    }, [isActivityRunning, isSubmitting]);

    useEffect(() => {
        if (error && isSubmitting) {
            setIsSubmitting(false);
            Toast.show({
                type: 'error',
                text1: 'Activity Error',
                text2: error
            });
        }
    }, [error, isSubmitting]);

    const toggleContact = (id: string) => {
        if (selectedContacts.includes(id)) {
            setSelectedContacts(selectedContacts.filter(c => c !== id));
        } else {
            setSelectedContacts([...selectedContacts, id]);
        }
    };

    const handleStartActivity = async () => {
        if (selectedContacts.length === 0) {
            Toast.show({
                type: 'error',
                // text1: 'Selection Error',
                text1: 'Please select at least one contact to notify.'
            });
            return;
        }

        // Request location permission and get current coordinates
        let location = { lat: 21.221479, long: 72.813392 }; // Fallback
        try {
            const hasPermission = await requestLocationPermission();
            if (hasPermission) {
                const currentPos = await getCurrentLocation();
                location = currentPos;
                dispatch(setUserLocation(currentPos));
                console.log('REAL LOCATION FETCHED ======>>>>', location);
            } else {
                Toast.show({
                    type: 'error',
                    text1: 'Permission Denied',
                    text2: 'Please enable location permissions to start tracking.'
                });
                return;
            }
        } catch (err) {
            console.log('Location Error:', err);
            // Continue with fallback or alert user
        }

        // Parse duration string to minutes
        let durationMinutes = 30;
        if (selectedDuration.includes('15')) durationMinutes = 15;
        else if (selectedDuration.includes('30')) durationMinutes = 30;
        else if (selectedDuration.includes('1 hour')) durationMinutes = 60;
        else if (selectedDuration.includes('2 hours')) durationMinutes = 120;

        setIsSubmitting(true);

        // Use FormData for multipart submission
        const formData = new FormData();
        formData.append('activity_name', activityName || 'Activity');
        formData.append('expected_duration', durationMinutes.toString());
        formData.append('start_activity_message', startMessage);
        formData.append('auto_send_start_message', '1');
        formData.append('starting_location[lat]', location.lat.toString());
        formData.append('starting_location[long]', location.long.toString());

        // Append multiple contacts
        selectedContacts.forEach(id => {
            formData.append('connected_contact[]', id);
        });

        dispatch(startActivityRequest(formData));
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#F663901A" />
            <SafeAreaView style={{ flex: 1 }}>
                <View style={[StyleSheet.absoluteFillObject, { zIndex: -1 }]} pointerEvents="none">
                    <Background />
                </View>

                {/* Header */}
                <View style={styles.headerContainer}>
                    <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7}>
                        <Image
                            source={require('../../assets/images/back.png')}
                            style={styles.backIcon}
                        />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Setup Activity</Text>
                </View>

                <KeyboardAvoidingView
                    behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                    style={{ flex: 1 }}
                >
                    <ScrollView
                        contentContainerStyle={styles.contentScroll}
                        showsVerticalScrollIndicator={false}
                        keyboardShouldPersistTaps="handled"
                    >
                        {/* What are you doing? */}
                        <Text style={styles.sectionTitle}>What are you doing?</Text>
                        <TouchableOpacity style={styles.dropdownBtn} activeOpacity={0.7}>
                            <TextInput
                                style={[styles.dropdownText, { width: "100%" }]}
                                value={activityName}
                                placeholderTextColor={'rgba(0, 0, 0, 0.3)'}
                                onChangeText={setActivityName}
                                placeholder="Enter your activity"
                            />
                        </TouchableOpacity>

                        {/* Expected Duration */}
                        <View style={styles.sectionTitleRow}>
                            <Text style={[styles.sectionTitle, { marginTop: 0, marginBottom: 0 }]}>Expected Duration</Text>
                            {/* <TouchableOpacity style={styles.unlockAllBtn} activeOpacity={0.7}>
                                <Image source={require('../../assets/images/crownOrange.png')} style={styles.crownIcon} />
                                <Text style={styles.unlockAllText}>Unlock All</Text>
                            </TouchableOpacity> */}
                        </View>
                        <View style={styles.durationsGrid}>
                            {durations.map((duration) => {
                                const isSelected = selectedDuration === duration;
                                return (
                                    <TouchableOpacity
                                        key={duration}
                                        style={[styles.durationItem, isSelected && styles.durationItemSelected]}
                                        onPress={() => setSelectedDuration(duration)}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={[styles.durationText, isSelected && styles.durationTextSelected]}>{duration}</Text>
                                        {isSelected && (
                                            <Image source={require('../../assets/images/tick-square.png')} style={styles.tickIcon} />
                                        )}
                                    </TouchableOpacity>
                                )
                            })}
                        </View>

                        {/* Notify Contacts */}
                        <Text style={styles.sectionTitle}>WHO TO NOTIFY</Text>
                        {loading && trustedContacts.length === 0 ? (
                            <View style={{ height: verticalScale(120), justifyContent: 'center', alignItems: 'center' }}>
                                <ActivityIndicator size="small" color="#F66390" />
                                <Text style={{ marginTop: 8, fontFamily: 'InstrumentSans-Regular', color: '#94A3B8', fontSize: 13 }}>Loading contacts...</Text>
                            </View>
                        ) : trustedContacts && trustedContacts.length > 0 ? (
                            trustedContacts.map((contact: any) => {
                                const isSelected = selectedContacts.includes(contact.id.toString());
                                return (
                                    <TouchableOpacity
                                        key={contact.id}
                                        style={styles.contactCard}
                                        onPress={() => toggleContact(contact.id.toString())}
                                        activeOpacity={0.7}
                                    >
                                        <View style={[styles.checkbox, isSelected && styles.checkboxChecked]}>
                                            {isSelected && (
                                                <Image source={require('../../assets/images/tick.png')} style={styles.checkImage} />
                                            )}
                                        </View>
                                        <View style={styles.contactInfo}>
                                            <Text style={styles.contactName}>{contact.name || contact.phone}</Text>
                                            <Text style={styles.contactPhone}>{contact.phone}</Text>
                                        </View>
                                    </TouchableOpacity>
                                )
                            })
                        ) : (
                            <View style={{ padding: verticalScale(10), alignItems: 'center' }}>
                                <Text style={{ fontFamily: 'InstrumentSans-Regular', color: '#94A3B8' }}>No trusted contacts found.</Text>
                                <TouchableOpacity onPress={() => navigation.navigate('AddNewContact' as any)}>
                                    <Text style={{ color: '#F66390', marginTop: verticalScale(5) }}>+ Add New Contact</Text>
                                </TouchableOpacity>
                            </View>
                        )}

                        {/* Start Message */}
                        <Text style={styles.sectionTitle}>Start Message</Text>
                        <View style={styles.startMessageContainer}>
                            <View style={styles.messageRow}>
                                <TextInput
                                    value={startMessage}
                                    onChangeText={setStartMessage}
                                    multiline={true}
                                    placeholder="Hey, I'm going for a"
                                    placeholderTextColor={'#1C1C1E'}
                                    style={{
                                        borderBottomColor: "#94A3B833",
                                        borderBottomWidth: 1,
                                        paddingBottom: verticalScale(4), // 👈 adds space between text & bottom border
                                        flex: 1, // allow wrapping in the row
                                        height: 'auto',
                                    }}
                                />
                                {/* <View style={{ flexDirection: "row", alignItems: "center" }} >
                                <View style={styles.pillRun}>
                                    <Text style={styles.pillRunText}>{activityName.toLowerCase()}</Text>
                                </View>
                                <Text style={[styles.messageText, { marginHorizontal: horizontalScale(10) }]}>for</Text>
                                <View style={styles.pillRun}>
                                    <Text style={styles.pillRunText}>{selectedDuration}</Text>
                                </View>

                            </View> */}
                            </View>
                            {/* <View style={styles.divider} /> */}
                            {/* <Text style={styles.warningText}>
                            This message will be sent to your trusted contacts when you start.
                        </Text> */}
                        </View>

                        {/* Start Activity Button */}
                        <TouchableOpacity
                            style={styles.startActivityBtn}
                            activeOpacity={0.8}
                            onPress={handleStartActivity}
                            disabled={loading}
                        >
                            {loading ? (
                                <ActivityIndicator color="#FFFFFF" />
                            ) : (
                                <Text style={styles.startActivityBtnText}>Start Activity</Text>
                            )}
                        </TouchableOpacity>
                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};