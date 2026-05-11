/**
 * SAFE IMPORT: We use a try/catch for the native Notifee library.
 * If the user hasn't rebuilt the app yet, the native module won't be found.
 * We catch it here to prevent the app from crashing.
 */
import { NativeModules } from 'react-native';
const { AlarmModule } = NativeModules;

let notifee: any = null;
try {
    notifee = require('@notifee/react-native').default;
} catch (e) {
    console.log('Notifee library found, but native module not linked yet. Rebuild required for lock screen features.');
}

/**
 * Manages the Lock Screen Persistent Notification (Foreground Service)
 * for active activity tracking.
 */
let isChannelCreated = false;


export const displayActivityNotification = async (
    title: string,
    body: string
) => {
    if (!notifee) {
        console.log('Notifee not available. Skipping lock screen notification.');
        return;
    }

    try {
        if (!isChannelCreated) {
            // Request permission (required for iOS and Android 13+)
            await notifee.requestPermission();

            // Create a channel (required for Android)
            await notifee.createChannel({
                id: 'activity_tracking',
                name: 'Activity Tracking',
                importance: 4, // High
                visibility: 1, // Public
            });
            isChannelCreated = true;
        }

        // Display a notification
        await notifee.displayNotification({
            id: 'active_activity',
            title: title,
            body: body,
            android: {
                channelId: 'activity_tracking',
                ongoing: false, // Allows user to swipe it away
                onlyAlertOnce: true, // Prevents chiming every second when the timer updates
                pressAction: {
                    id: 'default',
                },
                actions: [
                    {
                        title: '🚨 TRIGGER SOS',
                        pressAction: {
                            id: 'trigger_sos',
                            launchActivity: 'default', // Brings the app to the foreground
                        },
                    }
                ],
                color: '#F66390',
                importance: 4, // High
                visibility: 1, // Public
            },
        });
    } catch (error) {
        console.log('Error displaying notification:', error);
    }
};

export const stopActivityNotification = async () => {
    if (!notifee) return;

    try {
        await notifee.stopForegroundService();
        await notifee.cancelNotification('active_activity');
    } catch (error) {
        console.log('Error stopping notification:', error);
    }
};

export const triggerNativeSOSAlert = (
    message: string = "",
    soundEnabled: boolean = true,
    vibrationEnabled: boolean = true
) => {
    if (AlarmModule) {
        AlarmModule.triggerNow(
            Math.floor(Math.random() * 1000),
            message,
            soundEnabled,
            vibrationEnabled
        );
    } else {
        console.log('AlarmModule not available. Rebuild app.');
    }
};

export const triggerNativeSOSAlertWithDelay = (
    delaySeconds: number = 5,
    message: string = "",
    soundEnabled: boolean = true,
    vibrationEnabled: boolean = true
) => {
    if (AlarmModule) {
        AlarmModule.triggerWithDelay(
            delaySeconds,
            Math.floor(Math.random() * 1000),
            message,
            soundEnabled,
            vibrationEnabled
        );
    } else {
        console.log('AlarmModule not available. Rebuild app.');
    }
};

export const stopNativeSOSAlert = () => {
    if (AlarmModule) {
        AlarmModule.cancelAlarm(0);
    }
};

export const checkOverlayPermission = async (): Promise<boolean> => {
    if (AlarmModule) {
        return await AlarmModule.checkOverlayPermission();
    }
    return true;
};

export const openOverlaySettings = () => {
    if (AlarmModule) {
        AlarmModule.openOverlaySettings();
    }
};

export const isXiaomiDevice = async (): Promise<boolean> => {
    if (AlarmModule) {
        return await AlarmModule.isXiaomiDevice();
    }
    return false;
};

export const openAppDetails = () => {
    if (AlarmModule) {
        AlarmModule.openAppDetails();
    }
};

export const openMiuiPermissions = () => {
    if (AlarmModule) {
        AlarmModule.openMiuiPermissions();
    }
};

// ── TEST MODE HELPERS ──────────────────────────────────────────────────────────
// Schedules a real native SOS alert every 5 minutes via AlarmManager.
// Works in all 3 states: app open / app killed+unlocked / app killed+locked.

export const startTestMode = async (): Promise<string> => {
    if (!AlarmModule) {
        return 'AlarmModule not available — rebuild app first.';
    }
    try {
        const result = await AlarmModule.startTestMode();
        return result;
    } catch (e: any) {
        return `Failed to start test mode: ${e?.message ?? e}`;
    }
};

export const stopTestMode = async (): Promise<string> => {
    if (!AlarmModule) {
        return 'AlarmModule not available — rebuild app first.';
    }
    try {
        const result = await AlarmModule.stopTestMode();
        return result;
    } catch (e: any) {
        return `Failed to stop test mode: ${e?.message ?? e}`;
    }
};
export const getDisplayedNotifications = async (): Promise<any[]> => {
    if (!notifee) return [];
    try {
        return await notifee.getDisplayedNotifications();
    } catch (error) {
        console.log('Error getting displayed notifications:', error);
        return [];
    }
};

// ── END TEST MODE HELPERS ──────────────────────────────────────────────────────
