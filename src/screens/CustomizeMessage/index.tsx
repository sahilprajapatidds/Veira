import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, TouchableOpacity, StatusBar, TextInput, ScrollView, StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator, Alert } from 'react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { styles } from './style';
import { Background } from '../../component/background';
import { Header } from '../../component/Header';
import { verticalScale } from '../../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../../store/rootReducer';
import { updateMessageSettingsRequest } from '../../store/slices/settingsSlice';
import { getMeRequest } from '../../store/actions/authActions';
import Toast from 'react-native-toast-message';
import { useAppContext } from '../../context/AppContext';

type CustomizeMessageNavigationProp = NativeStackNavigationProp<RootStackParamList, 'CustomizeMessage'>;

export const CustomizeMessage = () => {
    const navigation = useNavigation<CustomizeMessageNavigationProp>();
    const route = useRoute<any>();
    const fromSettings = route.params?.fromSettings;

    const dispatch = useDispatch();
    const { messages, loading, error } = useSelector((state: RootState) => state.settings);
    const { user } = useSelector((state: RootState) => state.auth);
    const { setIsCompleted } = useAppContext();
    console.log(user, "user.....................");

    const [isSaving, setIsSaving] = useState(false);

    // Local state for immediate editing, but initialized from user settings
    const userSettings = user?.user_setting || {};

    const [warningMsg, setWarningMsg] = useState(userSettings.warning_message || '');
    const [emergencyMsg, setEmergencyMsg] = useState(userSettings.emergency_message || '');
    const [includeLocation, setIncludeLocation] = useState(userSettings.include_live_location === 1 || userSettings.include_live_location === '1');

    const [startActivityMsg, setStartActivityMsg] = useState(userSettings.start_activity_message || '');
    const [sendStartMsg, setSendStartMsg] = useState(userSettings.auto_send_start_message === 1 || userSettings.auto_send_start_message === '1');
    const [finishActivityMsg, setFinishActivityMsg] = useState(userSettings.end_activity_message || '');
    const [sendFinishMsg, setSendFinishMsg] = useState(userSettings.auto_send_end_message === 1 || userSettings.auto_send_end_message === '1');

    useFocusEffect(
        useCallback(() => {
            dispatch(getMeRequest());
        }, [dispatch])
    );

    // Sync local state when Redux data is loaded/changed
    useEffect(() => {
        if (user?.user_setting) {
            const settings = user.user_setting;
            const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';

            setWarningMsg(settings.warning_message || '');
            setEmergencyMsg(settings.emergency_message || '');
            setIncludeLocation(isTruthy(settings.include_live_location));
            setStartActivityMsg(settings.start_activity_message || '');
            setSendStartMsg(isTruthy(settings.auto_send_start_message));
            setFinishActivityMsg(settings.end_activity_message || '');
            setSendFinishMsg(isTruthy(settings.auto_send_end_message));
        }
    }, [user?.user_setting]);

    useEffect(() => {
        if (isSaving && !loading && !error) {
            setIsSaving(false);
            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Settings Saved Successfully!'
            });
            setTimeout(() => {
                if (fromSettings) {
                    navigation.goBack();
                } else {
                    setIsCompleted(true);
                    navigation.reset({
                        index: 0,
                        routes: [{ name: 'MainTabs' }],
                    });
                }
            }, 2000);
        } else if (isSaving && error) {
            setIsSaving(false);
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error
            });
        }
    }, [loading, error, isSaving]);

    const handleContinue = () => {
        const payload = {
            warning_message: warningMsg,
            emergency_message: emergencyMsg,
            include_live_location: includeLocation ? 1 : 0,
            start_activity_message: startActivityMsg,
            auto_send_start_message: sendStartMsg ? 1 : 0,
            end_activity_message: finishActivityMsg,
            auto_send_end_message: sendFinishMsg ? 1 : 0,
        };

        setIsSaving(true);
        dispatch(updateMessageSettingsRequest(payload));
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
                        <Header handleBack={handleBack} hideSkip={fromSettings} />

                        <Text style={styles.title}>Customize Messages</Text>
                        <Text style={styles.subtitle}>
                            Personalize your alert messages
                        </Text>

                        {/* Warning Message Input */}
                        <View style={styles.inputSection}>
                            <Text style={styles.inputLabel}>Warning Message</Text>
                            <View style={styles.textInputBox}>
                                <TextInput
                                    style={styles.textInput}
                                    multiline={true}
                                    value={warningMsg || 'I might need help. My current location is: {location}. Please check on me.'}
                                    onChangeText={setWarningMsg}
                                    placeholder="Enter your warning message..."
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                />
                            </View>
                        </View>

                        {/* Emergency Message Input */}
                        <View style={styles.inputSection}>
                            <Text style={styles.inputLabel}>Emergency Message</Text>
                            <View style={[styles.textInputBox, styles.emergencyBox]}>
                                <TextInput
                                    style={styles.textInput}
                                    multiline={true}
                                    value={emergencyMsg || "I need immediate help! My location: {location}. Please contact me or authorities immediately!"}
                                    onChangeText={setEmergencyMsg}
                                    placeholder="Enter your emergency message..."
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                />
                            </View>
                        </View>

                        {/* Toggle Live Location */}
                        <View style={styles.toggleRowContainer}>
                            <View style={styles.toggleTextContainer}>
                                <Text style={styles.toggleMainText}>Include Live Location</Text>
                                <Text style={styles.toggleSubText}>Add GPS coordinates to messages</Text>
                            </View>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setIncludeLocation(!includeLocation)}
                                style={[styles.switchTrack, !includeLocation && styles.switchTrackOff]}
                            >
                                <View style={[styles.switchThumb, !includeLocation && styles.switchThumbOff]} />
                            </TouchableOpacity>
                        </View>

                        <View style={styles.divider} />
                        <Text style={styles.sectionTitle}>Activity Notifications</Text>

                        {/* Start Activity Input */}
                        <View style={styles.inputSection}>
                            <Text style={styles.inputLabel}>Start Activity Message</Text>
                            <View style={styles.textInputBox}>
                                <TextInput
                                    style={styles.textInput}
                                    multiline={true}
                                    value={startActivityMsg || `I am about to start my activity..."hi, letting you know I am going on a run or <insert activity>"`}
                                    onChangeText={setStartActivityMsg}
                                    placeholder="Enter start message..."
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                />
                            </View>
                        </View>

                        {/* Toggle Send Start Message */}
                        <View style={styles.toggleRowContainer}>
                            <View style={styles.toggleTextContainer}>
                                <Text style={styles.toggleMainText}>Auto Send Start Message</Text>
                                <Text style={styles.toggleSubText}>Notify contact when starting</Text>
                            </View>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setSendStartMsg(!sendStartMsg)}
                                style={[styles.switchTrack, !sendStartMsg && styles.switchTrackOff]}
                            >
                                <View style={[styles.switchThumb, !sendStartMsg && styles.switchThumbOff]} />
                            </TouchableOpacity>
                        </View>

                        {/* Finish Activity Input */}
                        <View style={styles.inputSection}>
                            <Text style={styles.inputLabel}>Finish Activity Message</Text>
                            <View style={styles.textInputBox}>
                                <TextInput
                                    style={styles.textInput}
                                    multiline={true}
                                    value={finishActivityMsg || "Hi, I am now finished, thank you for watching over me"}
                                    onChangeText={setFinishActivityMsg}
                                    placeholder="Enter finish message..."
                                    placeholderTextColor="rgba(0, 0, 0, 0.3)"
                                />
                            </View>
                        </View>

                        {/* Toggle Send Finish Message */}
                        <View style={styles.toggleRowContainer}>
                            <View style={styles.toggleTextContainer}>
                                <Text style={styles.toggleMainText}>Auto Send Finish Message</Text>
                                <Text style={styles.toggleSubText}>Notify when you arrive safely</Text>
                            </View>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setSendFinishMsg(!sendFinishMsg)}
                                style={[styles.switchTrack, !sendFinishMsg && styles.switchTrackOff]}
                            >
                                <View style={[styles.switchThumb, !sendFinishMsg && styles.switchThumbOff]} />
                            </TouchableOpacity>
                        </View>

                        {/* Bottom Action */}
                        <View style={styles.bottomActions}>
                            <TouchableOpacity
                                style={styles.btnContinue}
                                onPress={handleContinue}
                                activeOpacity={0.7}
                                disabled={isSaving || loading}
                            >
                                {(isSaving || loading) ? (
                                    <ActivityIndicator color="#FFFFFF" />
                                ) : (
                                    <Text style={styles.btnContinueText}>{fromSettings ? 'Save Changes' : 'Complete Setup'}</Text>
                                )}
                            </TouchableOpacity>
                        </View>

                    </ScrollView>
                </KeyboardAvoidingView>
            </SafeAreaView>
        </View>
    );
};
