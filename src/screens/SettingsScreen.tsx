import React from 'react';
import { View, Text, StyleSheet, StatusBar, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { Background } from '../component/background';
import { horizontalScale, moderateScale, verticalScale } from '../utils/responsive';

import { useDispatch, useSelector } from 'react-redux';
import { logoutRequest } from '../store/actions/authActions';
import { RootState } from '../store/rootReducer';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

export const SettingsScreen = () => {
  const navigation = useNavigation<NavigationProp>();
  const dispatch = useDispatch();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const handleLogout = () => {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to logout?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: () => dispatch(logoutRequest()),
        },
      ],
      { cancelable: true }
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="transparent" translucent={true} />
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.backgroundContainer} pointerEvents="none">
          <Background />
        </View>

        {/* Header */}
        <View style={styles.headerWrapper}>
          <Text style={styles.title}>Settings</Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Premium Banner */}
          {/* <View style={styles.premiumCard}>
            <View style={styles.premiumIconContainer}>
                <Image source={require('../assets/images/crown.png')} style={styles.premiumIcon} />
            </View>
            <View style={styles.premiumTextContainer}>
                <Text style={styles.premiumTitle}>Unlock Veira Premium 💎</Text>
                <Text style={styles.premiumSubtitle}>Fake call, unlimited tracking, smart alerts & more</Text>
            </View>
          </View> */}

          {/* Account Section */}
          <Text style={styles.sectionTitle}>ACCOUNT</Text>

          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={() => navigation.navigate('ProfileScreen')}>
            <View style={styles.settingItemLeft}>
              <View style={styles.settingIconContainer}>
                <Image source={require('../assets/images/profile.png')} style={[styles.settingIcon, { tintColor: '#F66390' }]} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Profile</Text>
                <Text style={styles.settingSubtitle}>Name, photo, phone</Text>
              </View>
            </View>
            <Image source={require('../assets/images/downArrow.png')} style={styles.chevron} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={() => navigation.navigate('PrivacyScreen')}>
            <View style={styles.settingItemLeft}>
              <View style={styles.settingIconContainer}>
                <Image source={require('../assets/images/lockSetting.png')} style={[styles.settingIcon, { tintColor: '#F66390', width: horizontalScale(22), height: horizontalScale(22) }]} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Privacy</Text>
                <Text style={styles.settingSubtitle}>Location sharing, data</Text>
              </View>
            </View>
            <Image source={require('../assets/images/downArrow.png')} style={styles.chevron} />
          </TouchableOpacity>

          {/* <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={() => navigation.navigate('ChangePassword')}>
            <View style={styles.settingItemLeft}>
              <View style={styles.settingIconContainer}>
                <Image source={require('../assets/images/lockSetting.png')} style={[styles.settingIcon, { tintColor: '#F66390', width: horizontalScale(22), height: horizontalScale(22) }]} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Change Password</Text>
                <Text style={styles.settingSubtitle}>Update your security</Text>
              </View>
            </View>
            <Image source={require('../assets/images/downArrow.png')} style={styles.chevron} />
          </TouchableOpacity> */}



          {/* Preferences Section */}
          <Text style={styles.sectionTitle}>PREFERENCES</Text>

          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={() => navigation.navigate('CustomizeMessage', { fromSettings: true })}>
            <View style={styles.settingItemLeft}>
              <View style={styles.settingIconContainer}>
                <Image source={require('../assets/images/message-notif.png')} style={[styles.settingIcon, { tintColor: '#F66390' }]} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Customize Messages</Text>
                <Text style={styles.settingSubtitle}>Alert texts, auto-send</Text>
              </View>
            </View>
            <Image source={require('../assets/images/downArrow.png')} style={styles.chevron} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={() => navigation.navigate('NotificationScreen')}>
            <View style={styles.settingItemLeft}>
              <View style={styles.settingIconContainer}>
                <Image source={require('../assets/images/notification-bing.png')} style={[styles.settingIcon, { tintColor: '#F66390' }]} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Notifications</Text>
                <Text style={styles.settingSubtitle}>Alerts, reminders</Text>
              </View>
            </View>
            <Image source={require('../assets/images/downArrow.png')} style={styles.chevron} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={() => navigation.navigate('SOSSettingsScreen')}>
            <View style={styles.settingItemLeft}>
              <View style={styles.settingIconContainer}>
                <Image source={require('../assets/images/volume-high.png')} style={[styles.settingIcon, { tintColor: '#F66390' }]} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>SOS Settings</Text>
                <Text style={styles.settingSubtitle}>Countdown, actions</Text>
              </View>
            </View>
            <Image source={require('../assets/images/downArrow.png')} style={styles.chevron} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem} activeOpacity={0.7} onPress={() => navigation.navigate('LocationSettingsScreen')}>
            <View style={styles.settingItemLeft}>
              <View style={styles.settingIconContainer}>
                <Image source={require('../assets/images/location.png')} style={[styles.settingIcon, { tintColor: '#F66390' }]} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Location</Text>
                <Text style={styles.settingSubtitle}>Tracking preferences</Text>
              </View>
            </View>
            <Image source={require('../assets/images/downArrow.png')} style={styles.chevron} />
          </TouchableOpacity>

          <TouchableOpacity activeOpacity={0.7} style={[styles.settingItem, { marginBottom: verticalScale(40) }]} onPress={handleLogout}>
            <View style={styles.settingItemLeft}>
              <View style={[styles.settingIconContainer, { backgroundColor: 'rgba(239, 137, 105, 0.1)' }]}>
                <Image source={require('../assets/images/logout.png')} style={[styles.settingIcon, { tintColor: '#EF8969' }]} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={styles.settingTitle}>Sign out</Text>
                <Text style={styles.settingSubtitle}>Sign out of your account</Text>
              </View>
            </View>
          </TouchableOpacity>

          {/* Footer */}
          <View style={styles.footer}>
            <Text style={styles.footerText}>Made with by Veira</Text>
            <Text style={styles.footerSubText}>Version 1.0.0</Text>
          </View>

        </ScrollView>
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
  },
  title: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(28),
    color: '#1C1C1E',
  },
  scrollContent: {
    paddingHorizontal: horizontalScale(16),
    paddingTop: verticalScale(20),
    paddingBottom: verticalScale(100), // clear bottom tab
  },
  premiumCard: {
    width: '100%',
    height: verticalScale(80),
    backgroundColor: '#FFFFFF',
    borderRadius: moderateScale(15),
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.2)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: horizontalScale(16),
    marginBottom: verticalScale(25),
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 2,
  },
  premiumIconContainer: {
    width: horizontalScale(40),
    height: horizontalScale(40),
    backgroundColor: '#F66390',
    borderRadius: moderateScale(20),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(15),
  },
  premiumIcon: {
    width: horizontalScale(20),
    height: horizontalScale(20),
    resizeMode: 'contain',
    tintColor: '#FFFFFF',
  },
  premiumTextContainer: {
    flex: 1,
  },
  premiumTitle: {
    fontFamily: 'InstrumentSans-Bold',
    fontSize: moderateScale(16),
    color: '#1C1C1E',
    marginBottom: verticalScale(2),
  },
  premiumSubtitle: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(12),
    color: '#475569',
  },
  sectionTitle: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(12),
    color: '#475569',
    opacity: 0.8,
    textTransform: 'uppercase',
    marginBottom: verticalScale(15),
    letterSpacing: 0.5,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: verticalScale(20),
  },
  settingItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingIconContainer: {
    width: horizontalScale(50),
    height: horizontalScale(50),
    borderRadius: moderateScale(10),
    backgroundColor: '#94A3B81A',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: horizontalScale(16),
  },
  settingIcon: {
    width: horizontalScale(24),
    height: horizontalScale(24),
    resizeMode: 'contain',
  },
  settingTextContainer: {
    justifyContent: 'center',
  },
  settingTitle: {
    fontFamily: 'InstrumentSans-SemiBold',
    fontSize: moderateScale(14),
    color: '#1C1C1E',
    marginBottom: verticalScale(2),
  },
  settingSubtitle: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(12),
    color: '#475569',
  },
  chevron: {
    width: horizontalScale(18),
    height: horizontalScale(18),
    resizeMode: 'contain',
    tintColor: '#1C1C1E',
    transform: [{ rotate: '-90deg' }], // Using back button icon flipped
    opacity: 0.8,
  },
  footer: {
    alignItems: 'center',
    marginTop: verticalScale(0),
  },
  footerText: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(12),
    color: '#475569',
    marginBottom: verticalScale(2),
  },
  footerSubText: {
    fontFamily: 'InstrumentSans-Regular',
    fontSize: moderateScale(10),
    color: '#475569',
    opacity: 0.8,
  }
});
