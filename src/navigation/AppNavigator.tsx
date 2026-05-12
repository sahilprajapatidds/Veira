import React, { useEffect, useRef } from 'react';
import { NavigationContainer, NavigationContainerRef } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useSelector } from 'react-redux';
import { RootState } from '../store/rootReducer';
import { RootStackParamList } from './types';
import { SplashScreen } from '../screens/SplashScreen';
import { BottomTabNavigator } from './BottomTabNavigator';
import { DetailsScreen } from '../screens/DetailsScreen';
import { OnboardingPager } from '../screens/Onboarding/OnboardingPager';
import { OnboardingScreen1 } from '../screens/OnboardingScreen1';
import { OnboardingScreen2 } from '../screens/OnboardingScreen2';
import { OnboardingScreen3 } from '../screens/OnboardingScreen3';
import { Login } from '../screens/Login';
import { CreateAccount } from '../screens/CreateAccount';
import { VerifyNumber } from '../screens/VerifyNumber';
import { AddTrustedContact } from '../screens/AddTrustedContact';
import { AddContact } from '../screens/AddContact';
import { CustomizeMessage } from '../screens/CustomizeMessage';
import { EmergencyAlertScreen } from '../screens/EmergencyAlert';
import { SendWarningAlertScreen } from '../screens/SendWarningAlert';
import { SetupActivityScreen } from '../screens/SetupActivity';
import { TrackingActiveScreen } from '../screens/TrackingActive';
import { ActivityScreen } from '../screens/StartActivity';
import { Register } from '../screens/Register';
import { AddNewContact } from '../screens/AddContact/AddNewContact';
import { ForgotPassword } from '../screens/ForgotPassword';
import { AllActivities } from '../screens/AllActivities';
import { ChangePassword } from '../screens/ChangePassword';
import notifee, { EventType } from '@notifee/react-native';
import { onMessageReceived, onNotificationOpenedApp, getInitialNotification } from '../utils/fcm';
import { triggerNativeSOSAlert } from '../utils/notifications';
import { identifySOS, saveSosToHistory } from '../utils/sosHistory';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { sos } = useSelector((state: RootState) => state.settings);
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const prevAuth = useRef(isAuthenticated);

  const handleSOSNavigation = async (remoteMessage: any) => {
    if (!remoteMessage) return;

    // ── Guard: if THIS device is the one that sent the SOS, ignore.
    const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
    if (currentRoute === 'EmergencyAlert') {
      console.log('[SOS] Already on EmergencyAlert screen — ignoring to prevent self-alert loop.');
      return;
    }

    const isSos = identifySOS(remoteMessage);
    console.log(`[SOS] Incoming FCM — isSos=${isSos}`);

    if (isSos) {
      // ── STORE SOS HISTORY ──────────────────────────────────────────────────
      await saveSosToHistory(remoteMessage);
      // ───────────────────────────────────────────────────────────────────────

      const senderName = remoteMessage.data?.sender_name;
      const body = remoteMessage.data?.message ||
        remoteMessage.data?.body ||
        (senderName ? `SOS from ${senderName}` : null) ||
        remoteMessage.notification?.body ||
        'Emergency SOS Alert';

      const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';
      const soundEnabled = isTruthy(sos?.sound_alarm);
      const vibrationEnabled = isTruthy(sos?.vibration_feedback);

      console.log('[SOS] Triggering alert display');
      
      // ── FOREGROUND: Navigate to JS EmergencyAlert screen ──────────────────
      if (currentRoute !== 'EmergencyAlert') {
        navigationRef.current?.navigate('EmergencyAlert', {
          isRemote: true,
          message: body
        });
      }

      // ── BACKGROUND/LOCKSCREEN: Also launch native alarm service as fallback ──
      triggerNativeSOSAlert(body, soundEnabled, vibrationEnabled);
    }
  };

  const checkDisplayedSOS = async () => {
    try {
      const displayed = await notifee.getDisplayedNotifications();
      console.log(`[SOS] Startup Check — Found ${displayed.length} notifications in tray.`);
      
      for (const item of displayed) {
        const remoteMessage = { 
          data: item.notification.data || {}, 
          notification: item.notification,
          messageId: item.id 
        };
        
        if (identifySOS(remoteMessage)) {
          console.log(`[SOS] Found pending SOS in tray (ID: ${item.id}) — triggering alert screen.`);
          handleSOSNavigation(remoteMessage);
          break; // Trigger once
        }
      }
    } catch (e) {
      console.log('[SOS] Error during startup notification check:', e);
    }
  };

  useEffect(() => {
    // Check for any SOS notifications already in the tray on startup
    checkDisplayedSOS();

    // 1. Handle Notification when app is in QUIT state
    getInitialNotification((message) => {
      setTimeout(() => handleSOSNavigation(message), 1000);
    });

    // 2. Handle Notification when app is in BACKGROUND state
    const unsubscribeBackground = onNotificationOpenedApp((message) => {
      handleSOSNavigation(message);
    });

    // 3. Handle Notification when app is in FOREGROUND state
    const unsubscribeForeground = onMessageReceived((message) => {
      handleSOSNavigation(message);
    });

    // 4. Handle Notifee events (taps on notification)
    const unsubscribeNotifee = notifee.onForegroundEvent(({ type, detail }) => {
      // Automatic SOS navigation removed. 
      // Tapping a notification will now just open the app normally.
    });

    return () => {
      unsubscribeBackground();
      unsubscribeForeground();
      unsubscribeNotifee();
    };
  }, []);

  useEffect(() => {
    // If user's auth status changes to false, kick them back to auth flow
    if (prevAuth.current && !isAuthenticated) {
      if (navigationRef.current) {
        navigationRef.current.reset({
          index: 0,
          routes: [{ name: 'CreateAccount' }],
        });
      }
    }
    prevAuth.current = isAuthenticated;
  }, [isAuthenticated]);

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerStyle: { backgroundColor: '#f4511e' },
          headerTintColor: '#fff',
          headerTitleStyle: { fontWeight: 'bold' },
        }}
      >
        <Stack.Screen
          name="Splash"
          component={SplashScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Onboarding"
          component={OnboardingPager}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Login"
          component={Login}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CreateAccount"
          component={CreateAccount}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="VerifyNumber"
          component={VerifyNumber}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddTrustedContact"
          component={AddTrustedContact}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddContact"
          component={AddContact}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CustomizeMessage"
          component={CustomizeMessage}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="EmergencyAlert"
          component={EmergencyAlertScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="MainTabs"
          component={BottomTabNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="SendWarningAlertScreen"
          component={SendWarningAlertScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Details"
          component={DetailsScreen}
          options={{ title: 'Details Info' }}
        />
        <Stack.Screen
          name="Register"
          component={Register}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AddNewContact"
          component={AddNewContact}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ForgotPassword"
          component={ForgotPassword}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="AllActivities"
          component={AllActivities}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="ChangePassword"
          component={ChangePassword}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
