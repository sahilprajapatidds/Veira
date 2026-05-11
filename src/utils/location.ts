import { PermissionsAndroid, Platform } from 'react-native';

/**
 * SAFE IMPORT: We use a try/catch for the native geolocation library.
 * If the user hasn't rebuilt the app yet, the library throws an error
 * immediately on import. We catch it here to prevent the app from crashing.
 */
let Geolocation: any = null;
try {
    Geolocation = require('@react-native-community/geolocation').default;
} catch (e) {
    console.log('Geolocation library found, but native module not linked yet.');
}

/**
 * Fallback to IP-based geolocation if GPS is unavailable or native module is missing.
 * This works over HTTP and doesn't require native builds or GPS hardware.
 */
const fetchIPLocation = async (): Promise<{ lat: number; long: number }> => {
    try {
        console.log('Fetching IP-based location fallback...');
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        if (data && data.latitude && data.longitude) {
            console.log('IP Location Found:', data.latitude, data.longitude);
            return {
                lat: data.latitude,
                long: data.longitude
            };
        }
    } catch (error) {
        console.log('IP Location Error:', error);
    }
    // Final fallback to Surat, Gujarat, India
    return { lat: 21.221479, long: 72.813392 };
};

export const requestLocationPermission = async () => {
    if (Platform.OS === 'ios') {
        return true;
    }

    if (Platform.OS === 'android') {
        try {
            const granted = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
                {
                    title: 'Location Permission',
                    message: 'Veira needs access to your location.',
                    buttonPositive: 'OK',
                },
            );
            return granted === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
            return false;
        }
    }
    return true;
};

export const checkBackgroundLocationPermission = async () => {
    if (Platform.OS === 'ios') {
        // iOS handled differently, but for now we assume it's part of general location
        return true;
    }

    if (Platform.OS === 'android') {
        try {
            // Android 10+ requires ACCESS_BACKGROUND_LOCATION for true background tracking
            if (Platform.Version >= 29) {
                return await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION);
            }
            return await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
        } catch (err) {
            return false;
        }
    }
    return true;
};

export const requestBackgroundLocationPermission = async () => {
    if (Platform.OS === 'ios') {
        return true;
    }

    if (Platform.OS === 'android') {
        try {
            // First ensure we have foreground permission
            const foreground = await requestLocationPermission();
            if (!foreground) return false;

            // Android 10+ requires ACCESS_BACKGROUND_LOCATION
            if (Platform.Version >= 29) {
                const granted = await PermissionsAndroid.request(
                    PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
                    {
                        title: 'Background Location Permission',
                        message: 'Veira needs to track your location in the background to ensure your safety during activities.',
                        buttonPositive: 'Allow Always',
                        buttonNegative: 'Deny',
                    },
                );
                return granted === PermissionsAndroid.RESULTS.GRANTED;
            }
            return true;
        } catch (err) {
            return false;
        }
    }
    return true;
};

export const getCurrentLocation = (options?: { enableHighAccuracy?: boolean }): Promise<{ lat: number; long: number }> => {
    return new Promise(async (resolve) => {
        // Safe check for the native module property
        if (!Geolocation || typeof Geolocation.getCurrentPosition !== 'function') {
            console.log('Native Geolocation unavailable (unlinked), using IP fallback...');
            const ipLoc = await fetchIPLocation();
            resolve(ipLoc);
            return;
        }

        try {
            Geolocation.getCurrentPosition(
                (position: any) => {
                    console.log('Native GPS Position Found');
                    resolve({
                        lat: position.coords.latitude,
                        long: position.coords.longitude,
                    });
                },
                async (error: any) => {
                    console.log('Native GPS Error, falling back to IP:', error.message);
                    const ipLoc = await fetchIPLocation();
                    resolve(ipLoc);
                },
                {
                    enableHighAccuracy: options?.enableHighAccuracy || false,
                    timeout: 5000,
                    maximumAge: 10000,
                },
            );
        } catch (e) {
            console.log('Exception calling native geolocation, falling back to IP...');
            const ipLoc = await fetchIPLocation();
            resolve(ipLoc);
        }
    });
};

/**
 * Reverse Geocoding using Nominatim (OpenStreetMap)
 * Converts lat/long to "City, State"
 */
export const getAddressFromCoords = async (lat: number | string, long: number | string): Promise<string> => {
    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${long}&zoom=10&addressdetails=1`,
            {
                headers: {
                    'User-Agent': 'AuraApp/1.0', // Required by Nominatim policy
                },
            }
        );
        const data = await response.json();

        if (data && data.address) {
            const city = data.address.city || data.address.town || data.address.village || data.address.suburb || '';
            const state = data.address.state || '';
            const country = data.address.country || '';

            const parts = [city, state, country].filter(part => !!part);
            return parts.join(', ');
        }
    } catch (error) {
        console.log('Reverse Geocoding Error:', error);
    }
    return '';
};
