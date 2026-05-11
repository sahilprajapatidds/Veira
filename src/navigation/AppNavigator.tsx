import React, { useEffect, useRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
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

const Stack = createNativeStackNavigator<RootStackParamList>();

export const AppNavigator = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  const { sos } = useSelector((state: RootState) => state.settings);
  const navigationRef = useRef<NavigationContainerRef<RootStackParamList>>(null);
  const prevAuth = useRef(isAuthenticated);

  const handleSOSNavigation = (remoteMessage: any) => {
    if (!remoteMessage) return;

    // ── Guard: if THIS device is the one that sent the SOS (i.e. the user is on
    //    the EmergencyAlert countdown screen), do NOT show the alert on their own phone.
    const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
    if (currentRoute === 'EmergencyAlert') {
      console.log('[SOS] Already on EmergencyAlert screen — ignoring to prevent self-alert loop.');
      return;
    }

    // ── PRIMARY CHECK: backend sends data.alert = "true" / "1" ──────────────────
    const alertValue = remoteMessage.data?.alert;
    let shouldTrigger = typeof alertValue === 'string' &&
      ['true', '1', 'yes'].includes(alertValue.trim().toLowerCase());

    // ── FALLBACK CHECK: If data is empty, check Title/Body for "SOS Alert" ──────
    if (!shouldTrigger) {
      const title = remoteMessage.notification?.title || remoteMessage.data?.title || '';
      const body = remoteMessage.notification?.body || remoteMessage.data?.body || '';
      
      const triggerPhrases = ['sos alert', 'i need your help', 'emergency'];
      if (triggerPhrases.some(p => title.toLowerCase().includes(p) || body.toLowerCase().includes(p))) {
        console.log('[SOS] Fallback Trigger — Match found in Title/Body');
        shouldTrigger = true;
      }
    }

    console.log(`[SOS] Incoming FCM — shouldTrigger=${shouldTrigger}`);

    if (shouldTrigger) {
      // ── STORE SOS HISTORY ──────────────────────────────────────────────────
      const storeSOS = async () => {
        try {
          const historyRaw = await AsyncStorage.getItem('sos_history');
          const history = historyRaw ? JSON.parse(historyRaw) : [];
          const newEntry = {
            id: remoteMessage.messageId || Date.now().toString(),
            timestamp: new Date().toISOString(),
            data: remoteMessage.data,
            notification: remoteMessage.notification
          };
          // Keep last 50 alerts
          const updatedHistory = [newEntry, ...history].slice(0, 50);
          await AsyncStorage.setItem('sos_history', JSON.stringify(updatedHistory));
          console.log('[SOS] Alert saved to history.');
        } catch (e) {
          console.log('[SOS] Failed to store SOS history:', e);
        }
      };
      storeSOS();
      // ───────────────────────────────────────────────────────────────────────

      const body = remoteMessage.data?.message ||
        remoteMessage.data?.body ||
        remoteMessage.notification?.body ||
        'Emergency SOS Alert';

      const isTruthy = (val: any) => val === 1 || val === '1' || val === true || val === 'true';
      const soundEnabled = isTruthy(sos?.sound_alarm);
      const vibrationEnabled = isTruthy(sos?.vibration_feedback);

      console.log('[SOS] alert=true — triggering alert');
      
      // ── FOREGROUND: Navigate to JS EmergencyAlert screen ──────────────────
      const currentRoute = navigationRef.current?.getCurrentRoute()?.name;
      if (currentRoute !== 'EmergencyAlert') {
        navigationRef.current?.navigate('EmergencyAlert', {
          isRemote: true,
          message: body
        });
      }

      // ── BACKGROUND/LOCKSCREEN: Also launch native alarm service as fallback ──
      // This ensures the device wakes up even if the JS bridge is slow.
      triggerNativeSOSAlert(body, soundEnabled, vibrationEnabled);
    }
  };

  const checkDisplayedSOS = async () => {
    try {
      const displayed = await notifee.getDisplayedNotifications();
      console.log(`[SOS] Startup Check — Found ${displayed.length} notifications in tray.`);
      
      for (const item of displayed) {
        // Notifee stores FCM data in the 'data' property of the notification
        const data = item.notification.data || {};
        const title = item.notification.title || '';
        const body = item.notification.body || '';
        const alertValue = data.alert;
        
        const triggerPhrases = ['sos alert', 'i need your help', 'emergency'];
        const isSOS = (typeof alertValue === 'string' &&
          ['true', '1', 'yes'].includes(alertValue.trim().toLowerCase())) ||
          triggerPhrases.some(p => title.toLowerCase().includes(p) || body.toLowerCase().includes(p));
        
        if (isSOS) {
          console.log(`[SOS] Found pending SOS in tray (ID: ${item.id}) — triggering alert screen.`);
          handleSOSNavigation({ data: data, notification: item.notification });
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
