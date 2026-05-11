import React from 'react';
import { StatusBar, useColorScheme } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppNavigator } from './src/navigation/AppNavigator';
import { Provider } from 'react-redux';
import store from './src/store';
import Toast from 'react-native-toast-message';
import { requestUserPermission, getFCMToken } from './src/utils/fcm';

import { AppProvider } from './src/context/AppContext';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  React.useEffect(() => {
    const setupFCM = async () => {
      const hasPermission = await requestUserPermission();
      if (hasPermission) {
        const token = await getFCMToken();
        console.log('FCM Setup Complete. Token:', token);
      }
    };
    setupFCM();
  }, []);

  return (
    <Provider store={store}>
      <AppProvider>
        <SafeAreaProvider>
          <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
          <AppNavigator />
        </SafeAreaProvider>
      </AppProvider>
      <Toast />
    </Provider>
  );
}

export default App;
