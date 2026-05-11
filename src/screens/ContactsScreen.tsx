import React from 'react';
import { View, Text, StyleSheet, StatusBar, TouchableOpacity, Image, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Background } from '../component/background';
import { horizontalScale, moderateScale, verticalScale } from '../utils/responsive';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/rootReducer';
import { fetchTrustedContactsRequest, deleteTrustedContactRequest } from '../store/slices/activitySlice';
import { useFocusEffect } from '@react-navigation/native';

export const ContactsScreen = ({ navigation }: any) => {
    const dispatch = useDispatch();
    const { trustedContacts, loading } = useSelector((state: RootState) => state.activity);
    const [deletingId, setDeletingId] = React.useState<number | null>(null);

    useFocusEffect(
        React.useCallback(() => {
            dispatch(fetchTrustedContactsRequest({ page: 1 }));
        }, [dispatch])
    );

    const handleDelete = (id: number) => {
        setDeletingId(id);
        dispatch(deleteTrustedContactRequest(id));
    };

    React.useEffect(() => {
        if (!loading) {
            setDeletingId(null);
        }
    }, [loading]);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
            <SafeAreaView style={styles.safeArea}>
                <View style={styles.backgroundContainer} pointerEvents="none">
                    <Background />
                </View>

                {/* Header */}
                <View style={styles.headerWrapper}>
                    <Text style={styles.title}>Trusted Contacts</Text>
                    {/* <Text style={styles.subtitle}>{trustedContacts?.length || 0}/5 contacts</Text> */}
                </View>

                {/* Contacts List */}
                <View style={styles.cardsContainer}>
                    {loading && trustedContacts.length === 0 ? (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            <ActivityIndicator size="large" color="#F66390" />
                            <Text style={{ marginTop: 10, fontFamily: 'InstrumentSans-Regular', color: '#94A3B8' }}>Loading contacts...</Text>
                        </View>
                    ) : trustedContacts && trustedContacts.length > 0 ? (
                        trustedContacts.map((contact: any) => (
                            <View key={contact.id} style={styles.contactCard}>
                                <View style={styles.contactInfo}>
                                    <Text style={styles.contactName}>{contact.name || 'UNKNOWN'}</Text>
                                    <Text style={styles.contactNumber}>{contact.phone}</Text>
                                </View>
                                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                    <TouchableOpacity
                                        style={[styles.deleteIconContainer, { marginRight: 10, width: horizontalScale(18), height: horizontalScale(18), borderRadius: horizontalScale(15), justifyContent: 'center', alignItems: 'center' }]}
                                        activeOpacity={0.7}
                                        onPress={() => navigation.navigate('AddNewContact', { fromContact: true, contactData: contact })}
                                        disabled={loading}
                                    >
                                        <Image source={require('../assets/images/edit.png')} style={{ width: horizontalScale(18), height: horizontalScale(18), resizeMode: 'contain', tintColor: '#FCA5A5', }} />
                                    </TouchableOpacity>

                                    <TouchableOpacity
                                        style={styles.deleteIconContainer}
                                        activeOpacity={0.7}
                                        onPress={() => handleDelete(contact.id)}
                                        disabled={loading}
                                    >
                                        {deletingId === contact.id ? (
                                            <ActivityIndicator size="small" color="#FCA5A5" />
                                        ) : (
                                            <Image source={require('../assets/images/trash.png')} style={styles.deleteIcon} />
                                        )}
                                    </TouchableOpacity>
                                </View>
                            </View>
                        ))
                    ) : (
                        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                            <Text style={{ fontFamily: 'InstrumentSans-Regular', color: '#94A3B8' }}>
                                No trusted contacts found.
                            </Text>
                        </View>
                    )}

                    {/* Spacer */}
                    <View style={styles.bottomSpacer} />

                    {/* Add Contact Button */}
                    <TouchableOpacity
                        style={styles.addContactBtn}
                        activeOpacity={0.8}
                        onPress={() => navigation.navigate('AddNewContact', { fromContact: true })}
                    >
                        <Text style={styles.addContactBtnText}>+ Add Contact</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff8fa',
    },
    safeArea: {
        flex: 1,
    },
    backgroundContainer: {
        ...StyleSheet.absoluteFillObject,
        zIndex: -1,
    },
    headerWrapper: {
        marginTop: verticalScale(10),
        marginHorizontal: horizontalScale(16),
        marginBottom: verticalScale(30),
    },
    title: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(28),
        color: '#1C1C1E',
        marginBottom: verticalScale(4),
    },
    subtitle: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: moderateScale(14),
        color: '#475569',
    },
    cardsContainer: {
        flex: 1,
        paddingHorizontal: horizontalScale(16),
        paddingBottom: verticalScale(16),
    },
    contactCard: {
        width: '100%',
        height: verticalScale(79),
        backgroundColor: '#FFFFFF',
        borderRadius: moderateScale(15),
        borderWidth: 1,
        borderColor: 'rgba(148, 163, 184, 0.2)',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: horizontalScale(20),
        marginBottom: verticalScale(12),
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 5,
        elevation: 2,
    },
    contactInfo: {
        flexDirection: 'column',
        justifyContent: 'center',
    },
    contactName: {
        fontFamily: 'InstrumentSans-Bold',
        fontSize: moderateScale(16),
        color: '#1F3357',
        marginBottom: verticalScale(2),
        textTransform: 'uppercase',
    },
    contactNumber: {
        fontFamily: 'InstrumentSans-Regular',
        fontSize: moderateScale(14),
        color: '#475569',
    },
    deleteIconContainer: {
        width: horizontalScale(40),
        height: horizontalScale(40),
        justifyContent: 'center',
        alignItems: 'flex-end',
    },
    deleteIcon: {
        width: horizontalScale(20),
        height: horizontalScale(20),
        resizeMode: 'contain',
        tintColor: '#FCA5A5',
    },
    bottomSpacer: {
        flex: 1,
    },
    addContactBtn: {
        width: '100%',
        height: verticalScale(56),
        borderRadius: moderateScale(15),
        borderWidth: 1,
        borderColor: '#F66390',
        borderStyle: 'dashed',
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: verticalScale(80), // To clear the bottom tab bar properly
    },
    addContactBtnText: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(16),
        color: '#1C1C1E',
    }
});
