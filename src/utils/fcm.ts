import messaging from '@react-native-firebase/messaging';
import { Platform, PermissionsAndroid } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const requestUserPermission = async () => {
    if (Platform.OS === 'android' && Platform.Version >= 33) {
        const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
    } else {
        const authStatus = await messaging().requestPermission();
        const enabled =
            authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
            authStatus === messaging.AuthorizationStatus.PROVISIONAL;
        return enabled;
    }
};

export const getFCMToken = async () => {
    try {
        let fcmToken = await AsyncStorage.getItem('fcmToken');
        console.log('Old FCM Token:', fcmToken);
        
        if (!fcmToken) {
            fcmToken = await messaging().getToken();
            if (fcmToken) {
                console.log('New FCM Token:', fcmToken);
                await AsyncStorage.setItem('fcmToken', fcmToken);
            }
        }
        return fcmToken;
    } catch (error) {
        console.log('Error getting FCM token:', error);
        return null;
    }
};

export const onMessageReceived = (callback: (message: any) => void) => {
    return messaging().onMessage(async remoteMessage => {
        // ── DETAILED FCM LOG (FOREGROUND) ─────────────────────────────────────
        console.log('\n========== FCM MESSAGE (FOREGROUND) ==========');
        console.log('[FCM] messageId:', remoteMessage.messageId);
        console.log('[FCM] notification block:', JSON.stringify(remoteMessage.notification, null, 2));
        console.log('[FCM] data block:', JSON.stringify(remoteMessage.data, null, 2));
        console.log('[FCM] data.alert:', remoteMessage.data?.alert);
        console.log('[FCM] data.type:', remoteMessage.data?.type);
        console.log('[FCM] data.message:', remoteMessage.data?.message);
        console.log('[FCM] data.body:', remoteMessage.data?.body);
        console.log('==============================================\n');
        // ─────────────────────────────────────────────────────────────────────
        callback(remoteMessage);
    });
};

export const onNotificationOpenedApp = (callback: (message: any) => void) => {
    return messaging().onNotificationOpenedApp(remoteMessage => {
        // ── DETAILED FCM LOG (BACKGROUND → APP OPEN) ─────────────────────────
        console.log('\n========== FCM MESSAGE (BACKGROUND→OPEN) ==========');
        console.log('[FCM] messageId:', remoteMessage.messageId);
        console.log('[FCM] notification block:', JSON.stringify(remoteMessage.notification, null, 2));
        console.log('[FCM] data block:', JSON.stringify(remoteMessage.data, null, 2));
        console.log('[FCM] data.alert:', remoteMessage.data?.alert);
        console.log('====================================================\n');
        // ─────────────────────────────────────────────────────────────────────
        callback(remoteMessage);
    });
};

export const getInitialNotification = async (callback: (message: any) => void) => {
    const remoteMessage = await messaging().getInitialNotification();
    if (remoteMessage) {
        // ── DETAILED FCM LOG (QUIT STATE → APP OPEN) ──────────────────────────
        console.log('\n========== FCM MESSAGE (QUIT→OPEN) ==========');
        console.log('[FCM] messageId:', remoteMessage.messageId);
        console.log('[FCM] notification block:', JSON.stringify(remoteMessage.notification, null, 2));
        console.log('[FCM] data block:', JSON.stringify(remoteMessage.data, null, 2));
        console.log('[FCM] data.alert:', remoteMessage.data?.alert);
        console.log('=============================================\n');
        // ─────────────────────────────────────────────────────────────────────
        callback(remoteMessage);
    }
};
