import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, ActivityIndicator, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { RootState } from '../../store/rootReducer';
import { fetchActivitiesRequest } from '../../store/slices/activitySlice';
import { RecentActivityCard, formatDate } from '../Home';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Background } from '../../component/background';
import { horizontalScale, verticalScale, moderateScale } from '../../utils/responsive';
import { getAddressFromCoords } from '../../utils/location';

export const AllActivities = () => {
    const dispatch = useDispatch();
    const navigation = useNavigation();
    const { activitiesList, loading } = useSelector((state: RootState) => state.activity);
    const { user } = useSelector((state: RootState) => state.auth);
    const [resolvedAddresses, setResolvedAddresses] = useState<{ [key: number]: string }>({});

    useEffect(() => {
        dispatch(fetchActivitiesRequest());
    }, [dispatch]);

    useEffect(() => {
        const resolveAddresses = async () => {
            const activities = activitiesList || [];
            for (const activity of activities) {
                if (activity.id && !resolvedAddresses[activity.id] && activity.starting_location) {
                    const { lat, long } = activity.starting_location;
                    if (lat && long) {
                        const address = await getAddressFromCoords(lat, long);
                        if (address) {
                            setResolvedAddresses((prev: { [key: number]: string }) => ({ ...prev, [activity.id]: address }));
                        }
                    }
                }
            }
        };

        if (activitiesList?.length) {
            resolveAddresses();
        }
    }, [activitiesList]);

    const renderItem = ({ item: activity }: any) => {
        return (
            <RecentActivityCard
                title={activity.activity_name}
                date={formatDate(activity.created_at)}
                location={resolvedAddresses[activity.id] || activity.location_name || activity.location || "Local Trip"}
                distance={activity.distance ? `${activity.distance} km` : `- km`}
                pace={activity.pace ? `${activity.pace} /km` : `- /km`}
                time={`${activity.expected_duration || '0'} min`}
                contacts={`${activity.connected_contact?.length || 0} notified`}
                userName={user?.name || 'User'}
            />
        );
    };

    return (
        <View style={styles.container}>
            <SafeAreaView style={{ flex: 1 }}>
                <View style={[StyleSheet.absoluteFillObject, { zIndex: -1 }]} pointerEvents="none">
                    <Background />
                </View>

                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Image source={require('../../assets/images/back.png')} style={styles.backIcon} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>All Activities</Text>
                    <View style={{ width: 40 }} />
                </View>

                {loading && (!activitiesList || activitiesList.length === 0) ? (
                    <View style={styles.centerContainer}>
                        <ActivityIndicator size="large" color="#F66390" />
                        <Text style={styles.loadingText}>Loading activities...</Text>
                    </View>
                ) : (
                    <FlatList
                        data={[...activitiesList].reverse()}
                        keyExtractor={(item, index) => item.id?.toString() || index.toString()}
                        renderItem={renderItem}
                        contentContainerStyle={styles.listContent}
                        showsVerticalScrollIndicator={false}
                        ListEmptyComponent={
                            <View style={styles.centerContainer}>
                                <Text style={styles.emptyText}>No activities found.</Text>
                            </View>
                        }
                    />
                )}
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff8fa',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: horizontalScale(16),
        paddingVertical: verticalScale(16),
    },
    backButton: {
    },
    backIcon: {
        width: horizontalScale(48),
        height: horizontalScale(48),
        // tintColor: '#1C1C1E',
        resizeMode: 'contain',
    },
    headerTitle: {
        fontFamily: 'InstrumentSans-SemiBold',
        fontSize: moderateScale(18),
        color: '#1C1C1E',
    },
    listContent: {
        paddingHorizontal: horizontalScale(16),
        paddingBottom: verticalScale(20),
        flexGrow: 1,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingTop: verticalScale(100),
    },
    loadingText: {
        marginTop: 10,
        fontFamily: 'InstrumentSans-Regular',
        color: '#94A3B8',
    },
    emptyText: {
        fontFamily: 'InstrumentSans-Regular',
        color: '#94A3B8',
        fontSize: moderateScale(16),
    },
});
