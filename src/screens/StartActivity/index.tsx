import React from 'react';
import { View, Text, StatusBar, ScrollView, TouchableOpacity, StyleSheet, Image, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Background } from '../../component/background';
import { styles } from './style';
import { horizontalScale, moderateScale, verticalScale } from '../../utils/responsive';
import { useSelector } from 'react-redux';
import { RootState } from '../../store/rootReducer';

export const ActivityScreen = ({ navigation }: any) => {
    const { user } = useSelector((state: RootState) => state.auth);

    return (
        <View style={styles.container}>
            <StatusBar barStyle="dark-content" />
            <SafeAreaView style={{ flex: 1, }}>
                <View style={[StyleSheet.absoluteFillObject, { zIndex: -1 }]} pointerEvents="none">
                    <Background />
                </View>

                <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={styles.scrollContent}
                >
                    {/* Header */}
                    <View style={styles.header}>
                        <View>
                            <Text style={styles.greetingText}>Good Evening</Text>
                            <Text style={styles.titleText}>Stay Safe, {user?.name?.split(' ')[0] || 'User'} ✨</Text>
                        </View>
                        <TouchableOpacity style={styles.profileCircle} onPress={() => (navigation as any).navigate('SettingsTab', { screen: 'ProfileScreen' })}>
                            {user?.avatar ? (
                                <Image
                                    source={{ uri: user.avatar }}
                                    style={{ width: '100%', height: '100%', borderRadius: 100 }}
                                />
                            ) : (
                                <Text style={styles.profileLetter}>{user?.name?.charAt(0) || 'U'}</Text>
                            )}
                        </TouchableOpacity>
                    </View>
                    <TouchableOpacity style={styles.premiumCard} activeOpacity={0.8}>
                        {/* <View style={styles.premiumIconContainer}>
                            <Image
                                source={require('../../assets/images/crown.png')}
                                style={styles.premiumIcon}
                            />
                        </View>
                        <View style={styles.premiumTextContainer}>
                            <Text style={styles.premiumTitle}>Unlock Veira Premium 💎</Text>
                            <Text style={styles.premiumSubtitle}>
                                Fake call, unlimited tracking, smart alerts & more
                            </Text>
                        </View> */}
                    </TouchableOpacity>
                    <TouchableOpacity
                        // onPress={() => navigation.navigate('SetupActivityScreen')}
                        onPress={() => navigation.reset({
                            index: 0,
                            routes: [{ name: 'SetupActivityScreen' }],
                        })}
                        activeOpacity={0.9}
                        style={{
                            width: "100%",
                            height: verticalScale(500),
                            justifyContent: "center",
                            alignItems: "center",
                        }}
                    >
                        <Image
                            source={require('../../assets/images/startActivity.png')}
                            style={{ width: '100%', height: '100%' }}
                        // resizeMode="contain" // 👈 important
                        />
                    </TouchableOpacity>
                    {/* <TouchableOpacity onPress={() => navigation.navigate('EmergencyAlert')} style={{ marginTop: Platform.OS === 'android' ? verticalScale(30) : null, width: "100%", backgroundColor: "#F5C742", height: verticalScale(56), justifyContent: "center", alignItems: "center", borderRadius: moderateScale(15), flexDirection: "row" }} >
                        <Image source={require('../../assets/images/danger.png')} style={{
                            tintColor: '#FFFFFF', width: horizontalScale(20), marginRight: horizontalScale(3),
                            height: horizontalScale(20),
                        }} />
                        <Text style={{ color: "#FFFFFF", fontSize: moderateScale(15), fontFamily: "InstrumentSans-SemiBold" }}>Warning</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={{ width: "100%", marginTop: verticalScale(16), backgroundColor: "#FF3B30", height: verticalScale(56), justifyContent: "center", alignItems: "center", borderRadius: moderateScale(15) }} >
                        <Text style={{ color: "#ffffff", fontSize: moderateScale(15), fontFamily: "InstrumentSans-SemiBold" }}>Emergency Alert</Text>
                    </TouchableOpacity> */}
                </ScrollView>
            </SafeAreaView>
        </View>
    );
};
