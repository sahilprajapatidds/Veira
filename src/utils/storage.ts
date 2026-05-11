import AsyncStorage from '@react-native-async-storage/async-storage';

const APP_LAUNCHED = 'APP_LAUNCHED';

export const setAppLaunched = async () => {
  try {
    await AsyncStorage.setItem(APP_LAUNCHED, 'true');
  } catch (error) {
    console.error('Error setting app launched', error);
  }
};

export const getAppLaunched = async () => {
  try {
    const value = await AsyncStorage.getItem(APP_LAUNCHED);
    return value === 'true';
  } catch (error) {
    console.error('Error getting app launched', error);
    return false;
  }
};
