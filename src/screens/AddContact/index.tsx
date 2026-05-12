import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StatusBar, Image, ScrollView, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useDispatch, useSelector } from 'react-redux';
import { RootStackParamList } from '../../navigation/types';
import { styles } from './style';
import { Background } from '../../component/background';
import { Header } from '../../component/Header';
import { verticalScale } from '../../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchTrustedContactsRequest, deleteTrustedContactRequest, updateTrustedContactRequest, resetActivitySuccess } from '../../store/slices/activitySlice';
import { RootState } from '../../store/rootReducer';
import Toast from 'react-native-toast-message';

type AddContactNavigationProp = NativeStackNavigationProp<RootStackParamList, 'AddContact'>;

interface ContactToggleProps {
    label: string;
    value: boolean;
    onToggle: () => void;
    isLast?: boolean;
}

const ContactToggle = ({ label, value, onToggle, isLast }: ContactToggleProps) => (
    <View style={[styles.toggleRow, isLast && styles.toggleRowLast]}>
        <Text style={styles.toggleText}>{label}</Text>
        <TouchableOpacity
            activeOpacity={0.8}
            onPress={onToggle}
            style={[styles.switchTrack, !value && styles.switchTrackOff]}
        >
            <View style={[styles.switchThumb, !value && styles.switchThumbOff]} />
        </TouchableOpacity>
    </View>
);

export const AddContact = () => {
    const navigation = useNavigation<AddContactNavigationProp>();
    const dispatch = useDispatch();
    const { trustedContacts, loading, error, updateSuccess, deleteSuccess } = useSelector((state: RootState) => state.activity);



    useEffect(() => {
        dispatch(fetchTrustedContactsRequest({ page: 1 }));
    }, [dispatch]);

    // Handle feedback for success and errors
    useEffect(() => {
        if (updateSuccess) {
            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Notification preferences updated'
            });
            dispatch(resetActivitySuccess());
        }
    }, [updateSuccess, dispatch]);

    useEffect(() => {
        if (deleteSuccess) {
            Toast.show({
                type: 'success',
                text1: 'Success',
                text2: 'Contact removed successfully'
            });
            dispatch(resetActivitySuccess());
        }
    }, [deleteSuccess, dispatch]);

    useEffect(() => {
        if (error) {
            Toast.show({
                type: 'error',
                text1: 'Error',
                text2: error
            });
        }
    }, [error]);

    // useEffect(() => {
    //     if (error) {
    //         Alert.alert('Contact Error', error);
    //     }
    // }, [error]);

    const handleToggle = (id: string | number, type: 'warning' | 'emergency') => {
        const contact = trustedContacts.find(c => c.id === id);
        if (!contact) return;

        let newAlertLevels = [...(contact.alert_levels || [])];
        if (newAlertLevels.includes(type)) {
            newAlertLevels = newAlertLevels.filter(level => level !== type);
        } else {
            newAlertLevels.push(type);
        }

        dispatch(updateTrustedContactRequest({
            id,
            data: { 
                name: contact.name,
                phone: contact.phone,
                email: contact.email,
                alert_levels: newAlertLevels 
            }
        }));
    };

    const handleDelete = (id: string | number) => {

        Alert.alert(
            'Delete Contact',
            'Are you sure you want to remove this trusted contact?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: () => {
                        dispatch(deleteTrustedContactRequest(id));
                    }
                }
            ]
        );
    };



    const handleContinue = () => {
        navigation.navigate('CustomizeMessage');
    };

    const handleBack = () => {
        navigation.goBack();
    };

    const handleAddNewContact = () => {
        navigation.navigate('AddNewContact');
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

            <SafeAreaView style={{ flex: 1, marginTop: verticalScale(10) }}>
                <View style={[StyleSheet.absoluteFillObject, { zIndex: -1 }]} pointerEvents="none">
                    <Background />
                </View>

                {/* Using standard ScrollView to fit properly without keyboard issues since there's no input */}
                <ScrollView contentContainerStyle={styles.contentContainer}>
                    <Header handleBack={handleBack} />

                    <Text style={styles.title}>Add Trusted Contacts</Text>
                    {trustedContacts.length === 0 ? (
                        <Text style={styles.subtitle}>
                            Add people who can help emergencies.
                        </Text>
                    ) : (
                        <Text style={styles.subtitle}>
                            Choose the people you trust to stay informed during your activities.
                        </Text>
                    )}

                    {loading && trustedContacts.length === 0 ? (
                        <View style={{ marginTop: verticalScale(50) }}>
                            <ActivityIndicator size="large" color="#F66390" />
                        </View>
                    ) : trustedContacts.length === 0 ? (
                        <View style={styles.centerContent}>
                            <Image
                                source={require('../../assets/images/people.png')}
                                style={styles.peopleImage}
                            />
                            <Text style={styles.emptyStateText}>
                                No contacts added yet.{'\n'}Add someone you trust.
                            </Text>
                        </View>
                    ) : (
                        trustedContacts.map((contact: any) => {
                            const notifyWarning = contact.alert_levels?.includes('warning') || false;
                            const notifyEmergency = contact.alert_levels?.includes('emergency') || false;

                            return (
                                <View key={contact.id} style={styles.cardContainer}>
                                    <View style={styles.cardHeader}>
                                        <View>
                                            <Text style={styles.cardName}>{contact.name}</Text>
                                            <Text style={styles.cardPhone}>{contact.phone}</Text>
                                        </View>
                                        <TouchableOpacity onPress={() => handleDelete(contact.id)} activeOpacity={0.7}>
                                            <Image
                                                source={require('../../assets/images/trash.png')}
                                                style={styles.trashIcon}
                                            />
                                        </TouchableOpacity>
                                    </View>

                                    <View style={styles.divider} />

                                    <ContactToggle
                                        label="Notify on Warning"
                                        value={notifyWarning}
                                        onToggle={() => handleToggle(contact.id, 'warning')}
                                    />
                                    <ContactToggle
                                        label="Notify on Emergency"
                                        value={notifyEmergency}
                                        onToggle={() => handleToggle(contact.id, 'emergency')}
                                        isLast={true}
                                    />

                                </View>
                            );
                        })
                    )}


                    {/* Bottom Actions */}
                    <View style={styles.bottomActions}>
                        <TouchableOpacity style={styles.btnAddContact} onPress={handleAddNewContact} activeOpacity={0.7}>
                            <Text style={styles.btnAddContactText}>+ Add Contact</Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.btnContinue} onPress={handleContinue} activeOpacity={0.7}>
                            <Text style={styles.btnContinueText}>Continue</Text>
                        </TouchableOpacity>
                    </View>

                </ScrollView>
            </SafeAreaView>

        </View>
    );
};
