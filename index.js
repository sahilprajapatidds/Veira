/**
 * @format
 */

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import notifee, { EventType } from '@notifee/react-native';
import messaging from '@react-native-firebase/messaging';
import { triggerNativeSOSAlert, stopNativeSOSAlert } from './src/utils/notifications';
import { identifySOS, saveSosToHistory } from './src/utils/sosHistory';

// Register background handler for FCM
// NOTE: Automatic SOS alerts are now primarily handled by SOSMessagingService.kt (Native) 
// for maximum reliability when the app is closed. This JS handler serves as a fallback.
messaging().setBackgroundMessageHandler(async remoteMessage => {
    console.log('FCM Background Message Received:', remoteMessage.messageId);

    if (identifySOS(remoteMessage)) {
        console.log('[SOS] Identified SOS in background. Storing to history...');
        await saveSosToHistory(remoteMessage);
    }
});

// Register background handler for Notifee
notifee.onBackgroundEvent(async ({ type, detail }) => {
    const { notification, pressAction } = detail;

    console.log('Background Event:', type, pressAction?.id);

    if (type === EventType.ACTION_PRESS && (pressAction?.id === 'stop_alarm' || pressAction?.id === 'cancel_sos')) {
        stopNativeSOSAlert();
        if (notification?.id) {
            await notifee.cancelNotification(notification.id);
        }
    }
});

AppRegistry.registerComponent(appName, () => App);



