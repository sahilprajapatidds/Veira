import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, StatusBar, Platform, Image, ActivityIndicator } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import { horizontalScale, verticalScale, moderateScale } from '../utils/responsive';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../store/rootReducer';
import { fetchActivitiesRequest, setUserLocation } from '../store/slices/activitySlice';
import { getCurrentLocation, requestLocationPermission } from '../utils/location';

const bgTop = require('../assets/images/bgTop.png');
const mapIcon = require('../assets/images/map.png');

export const LocationScreen = () => {
    const dispatch = useDispatch();
    const { activitiesList, loading } = useSelector((state: RootState) => state.activity);

    // Default region
    const [region, setRegion] = useState({
        latitude: 21.221479,
        longitude: 72.813392,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
    });

    useEffect(() => {
        const fetchLocation = async () => {
            try {
                const hasPermission = await requestLocationPermission();
                if (hasPermission) {
                    const location = await getCurrentLocation();
                    if (location && typeof location.lat === 'number') {
                        setRegion(prev => ({
                            ...prev,
                            latitude: location.lat,
                            longitude: location.long,
                        }));
                        dispatch(setUserLocation(location));
                    }
                }
            } catch (error) {
                console.log('Location Error:', error);
            }
        };
        fetchLocation();
        dispatch(fetchActivitiesRequest());
    }, [dispatch]);

    const totalDistance = activitiesList.reduce((acc: number, curr: any) => acc + (parseFloat(curr.distance) || 0), 0).toFixed(1);
    const activityCount = activitiesList.length;

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />

            <MapView
                provider={Platform.OS === 'android' ? PROVIDER_GOOGLE : undefined}
                style={StyleSheet.absoluteFillObject}
                region={region}
                showsUserLocation={true}
            >
                <Marker
                    coordinate={{
                        latitude: region.latitude,
                        longitude: region.longitude,
                    }}
                    title="Current Location"
                >
                    <Image
                        source={require('../assets/images/location.png')}
                        style={{ width: horizontalScale(35), height: horizontalScale(35), tintColor: '#F66390' }}
                        resizeMode="contain"
                    />
                </Marker>
            </MapView>

            <SafeAreaView style={styles.overlayContainer} pointerEvents="box-none">
                <Image
                    source={bgTop}
                    style={styles.bgTop}
                    resizeMode="stretch"
                />

                {/* Top Card */}
                <View style={styles.topCard}>
                    <View style={styles.topCardLeft}>
                        <Image source={mapIcon} style={styles.topIcon} />
                        <Text style={styles.topCardText}>Activity Map</Text>
                    </View>
                    <View style={styles.greenDotContainer}>
                        <View style={styles.greenDot} />
                    </View>
                </View>

                {/* Spacer */}
                <View style={{ flex: 1 }} pointerEvents="none" />

                {/* Bottom Card */}
                <View style={styles.bottomCard}>
                    {loading && activitiesList.length === 0 ? (
                        <View style={{ height: verticalScale(120), justifyContent: 'center', alignItems: 'center' }}>
                            <ActivityIndicator size="small" color="#F66390" />
                            <Text style={[styles.bottomSubtitle, { marginTop: 10 }]}>Updating history...</Text>
                        </View>
                    ) : (
                        <>
                            <View style={styles.bottomCardHeader}>
                                <Text style={styles.bottomTitle}>Activity History</Text>
                                <Text style={styles.bottomSubtitle}>{activityCount} total routes | All time</Text>
                            </View>

                            <View style={styles.statsContainer}>
                                {/* <View style={styles.statBox}>
                                    <Text style={styles.statValue}>{totalDistance} km</Text>
                                    <Text style={styles.statLabel}>TOTAL DISTANCE</Text>
                                </View> */}

                                {/* <View style={styles.divider} /> */}

                                <View style={styles.statBox}>
                                    <Text style={styles.statValue}>{activityCount}</Text>
                                    <Text style={styles.statLabel}>ACTIVITIES</Text>
                                </View>

                                <View style={styles.divider} />

                                <View style={styles.statBox}>
                                    <Text style={styles.statValue}>100%</Text>
                                    <Text style={styles.statLabel}>SAFE TRIPS</Text>
                                </View>
                            </View>
                        </>
                    )}
                </View>
            </SafeAreaView>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    overlayContainer: {
        flex: 1,
        paddingHorizontal: horizontalScale(16),
        paddingBottom: verticalScale(16),
        justifyContent: 'space-between',
    },
    bgTop: {
        position: 'absolute',
        top: 0,
        alignSelf: 'center',
        width: horizontalScale(730),
        height: verticalScale(277),
        opacity: 0.8,
    },
    topCard: {
        width: '100%',
        height: verticalScale(52),
        backgroundColor: '#FFFFFF',
        borderRadius: moderateScale(16),
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: horizontalScale(16),
        elevation: 3,
        marginTop: verticalScale(10),
    },
    topCardLeft: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    topIcon: {
        width: horizontalScale(24),
        height: horizontalScale(24),
        resizeMode: 'contain',
        tintColor: '#FF5C8A',
        marginRight: horizontalScale(12),
    },
    topCardText: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: '#1C1C1E',
    },
    greenDotContainer: {
        width: horizontalScale(24),
        height: horizontalScale(24),
        borderRadius: moderateScale(12),
        backgroundColor: 'rgba(34, 197, 94, 0.1)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    greenDot: {
        width: horizontalScale(8),
        height: horizontalScale(8),
        borderRadius: moderateScale(4),
        backgroundColor: '#22C55E',
    },
    bottomCard: {
        width: '100%',
        backgroundColor: '#FFFFFF',
        borderRadius: moderateScale(15),
        borderWidth: 1,
        borderColor: 'rgba(148, 163, 184, 0.2)',
        padding: moderateScale(20),
        marginBottom: Platform.OS === 'ios' ? verticalScale(60) : verticalScale(100),
    },
    bottomCardHeader: {
        marginBottom: verticalScale(15),
    },
    bottomTitle: {
        fontSize: moderateScale(16),
        fontWeight: '600',
        color: '#1C1C1E',
        marginBottom: verticalScale(2),
    },
    bottomSubtitle: {
        fontSize: moderateScale(13),
        color: '#475569',
    },
    statsContainer: {
        width: '100%',
        height: verticalScale(56),
        backgroundColor: '#F66390',
        borderRadius: moderateScale(15),
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: horizontalScale(5),
    },
    statBox: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    statValue: {
        fontSize: moderateScale(14),
        fontWeight: 'bold',
        color: '#FFFFFF',
        marginBottom: verticalScale(2),
    },
    statLabel: {
        fontSize: moderateScale(8),
        color: 'rgba(255, 255, 255, 0.8)',
        letterSpacing: 0.5,
    },
    divider: {
        width: 1,
        height: '60%',
        backgroundColor: 'rgba(255, 255, 255, 0.3)',
    }
});
