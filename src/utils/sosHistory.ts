import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Identifies if a remote message (FCM) is an SOS alert based on data fields, 
 * notification titles, or message bodies.
 */
export const identifySOS = (remoteMessage: any): boolean => {
    if (!remoteMessage) return false;

    // ── PRIMARY CHECK: backend sends data.alert = "true" / "1" / "yes" ─────────
    const alertValue = remoteMessage.data?.alert;
    let isSos = typeof alertValue === 'string' &&
        ['true', '1', 'yes'].includes(alertValue.trim().toLowerCase());

    // ── SECONDARY CHECK: backend sends data.type = "sos" ───────────────────────
    if (!isSos && remoteMessage.data?.type?.toLowerCase() === 'sos') {
        isSos = true;
    }

    // ── FALLBACK CHECK: If data is ambiguous, check Title/Body for keywords ──
    if (!isSos) {
        const title = remoteMessage.notification?.title || remoteMessage.data?.title || '';
        const body = remoteMessage.notification?.body || remoteMessage.data?.body || '';

        const triggerPhrases = ['sos alert', 'i need your help', 'emergency', 'help me'];
        const titleLower = title.toLowerCase();
        const bodyLower = body.toLowerCase();
        
        // Match phrases or standalone 'sos'
        if (
            triggerPhrases.some(p => titleLower.includes(p) || bodyLower.includes(p)) ||
            titleLower.includes('sos')
        ) {
            isSos = true;
        }
    }

    return isSos;
};

/**
 * Stores an SOS alert notification in the local history.
 * Keeps only the last 50 alerts.
 */
export const saveSosToHistory = async (remoteMessage: any): Promise<boolean> => {
    if (!remoteMessage) return false;
    
    try {
        const historyRaw = await AsyncStorage.getItem('sos_history');
        const history = historyRaw ? JSON.parse(historyRaw) : [];
        
        const newEntry = {
            id: remoteMessage.messageId || Date.now().toString(),
            timestamp: new Date().toISOString(),
            data: remoteMessage.data || {},
            notification: remoteMessage.notification || {}
        };

        // Avoid duplicate storage if the same message arrives multiple times
        if (history.some((item: any) => item.id === newEntry.id)) {
            console.log('[SOS History] Alert already exists in history. Skipping.');
            return true;
        }

        // Keep last 50 alerts
        const updatedHistory = [newEntry, ...history].slice(0, 50);
        await AsyncStorage.setItem('sos_history', JSON.stringify(updatedHistory));
        
        console.log('[SOS History] Alert successfully saved to history.');
        return true;
    } catch (e) {
        console.log('[SOS History] Failed to store SOS history:', e);
        return false;
    }
};

/**
 * Retrieves the stored SOS alert history.
 */
export const getSosHistory = async (): Promise<any[]> => {
    try {
        const historyRaw = await AsyncStorage.getItem('sos_history');
        return historyRaw ? JSON.parse(historyRaw) : [];
    } catch (e) {
        console.log('[SOS History] Failed to fetch history:', e);
        return [];
    }
};

/**
 * Clears the SOS alert history.
 */
export const clearSosHistory = async (): Promise<void> => {
    try {
        await AsyncStorage.removeItem('sos_history');
    } catch (e) {
        console.log('[SOS History] Failed to clear history:', e);
    }
};
