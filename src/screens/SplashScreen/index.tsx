import React, { useEffect } from 'react';
import { View, Text } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../navigation/types';
import { styles } from './style';
import { getAppLaunched } from '../../utils/storage';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useDispatch, useSelector } from 'react-redux';
import { loginSuccess, getMeRequest } from '../../store/actions/authActions';
import { RootState } from '../../store/rootReducer';
import { verticalScale } from '../../utils/responsive';
import { useAppContext } from '../../context/AppContext';

// Since we are creating a custom prop for the splash screen
type SplashScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Splash'>;

export const SplashScreen = () => {
  const navigation = useNavigation<SplashScreenNavigationProp>();
  const dispatch = useDispatch();
  const { user, isAuthenticated, isProfileCompleted, loading, error } = useSelector((state: RootState) => state.auth);
  const { setIsCompleted } = useAppContext();

  useEffect(() => {
    const initAuth = async () => {
      const hasLaunched = await getAppLaunched();
      const userToken = await AsyncStorage.getItem('userToken');

      if (userToken) {
        // Restore token and fetch latest user info
        dispatch(loginSuccess({ user: null, token: userToken }));
        dispatch(getMeRequest());
      } else {
        // No token, wait 3 seconds for brand exposure then go to Onboarding or Login
        setTimeout(() => {
          if (hasLaunched) {
            // navigation.replace('CreateAccount');
            navigation.replace('CreateAccount');
          } else {
            navigation.replace('Onboarding');
          }
        }, 3000);
      }
    };

    initAuth();
  }, [dispatch, navigation]);

  // Handle navigation once user data is loaded
  useEffect(() => {
    if (isAuthenticated && user) {
      if (isProfileCompleted) {
        // Only navigate to Home if profile is done
        setIsCompleted(true);
        navigation.reset({
          index: 0,
          routes: [{ name: 'MainTabs' }],
        });
      } else {
        // Otherwise prompt to finish registration
        navigation.reset({
          index: 0,
          routes: [{ name: 'Register' }],
        });
      }
    } else if (error && !loading) {
      // Only kick user to login if it's an authorization/session error
      const isAuthError = error.includes('401') || error.includes('419') || error.toLowerCase().includes('failed to fetch user data');

      if (isAuthError) {
        navigation.replace('CreateAccount');
      } else {
        // For other errors (network, etc.), maybe retry or show alert
        console.log('Session restore error (non-auth):', error);
      }
    }
  }, [isAuthenticated, user, isProfileCompleted, error, loading, navigation]);

  return (
    <View style={styles.container}>
      {/* Content Group */}
      <View style={styles.contentGroup}>
        <Text style={styles.brandTitle}>Veira</Text>
        <Text style={styles.welcomeText}>Welcome to Veira</Text>
        <Text style={styles.subtitleText}>
          Made for women. Designed to move with you.</Text>
        <Text style={[styles.subtitleText, { marginTop: verticalScale(5) }]}>
          We believe every woman should feel confident{'\n'}
          moving freely wherever she goes.
        </Text>
      </View>
    </View>
  );
};
