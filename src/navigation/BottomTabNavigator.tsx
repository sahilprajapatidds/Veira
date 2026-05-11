import React, { useEffect } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { BottomTabParamList } from './types';
import { Home } from '../screens/Home';
import { SettingsScreen } from '../screens/SettingsScreen';
import { LocationScreen } from '../screens/LocationScreen';
import { ContactsScreen } from '../screens/ContactsScreen';
import { CustomTabBar } from './CustomTabBar';
import { ActivityScreen } from '../screens/StartActivity';
import { SetupActivityScreen } from '../screens/SetupActivity';
import { TrackingActiveScreen } from '../screens/TrackingActive';
import { ProfileScreen } from '../screens/ProfileScreen';
import { PrivacyScreen } from '../screens/PrivacyScreen';
import { NotificationScreen } from '../screens/NotificationScreen';
import { SOSSettingsScreen } from '../screens/SOSSettingsScreen';
import { LocationSettingsScreen } from '../screens/LocationSettingsScreen';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store/rootReducer';
import { fetchCurrentActivityRequest } from '../store/slices/activitySlice';

import { useAppContext } from '../context/AppContext';

const Tab = createBottomTabNavigator<BottomTabParamList>();
const ActivityStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();
const HomeStack = createNativeStackNavigator();

// Home gets its own stack so ProfileScreen is scoped to HomeTab only.
// This prevents the Settings tab from inheriting the Profile route.
const HomeStackNavigator = () => {
  return (
    <HomeStack.Navigator screenOptions={{ headerShown: false }}>
      <HomeStack.Screen name="Home" component={Home} />
      <HomeStack.Screen name="ProfileScreen" component={ProfileScreen} />
    </HomeStack.Navigator>
  );
};

const SettingsStackNavigator = () => {
  return (
    <SettingsStack.Navigator screenOptions={{ headerShown: false }}>
      <SettingsStack.Screen name="Settings" component={SettingsScreen} />
      <SettingsStack.Screen name="ProfileScreen" component={ProfileScreen} />
      <SettingsStack.Screen name="PrivacyScreen" component={PrivacyScreen} />
      <SettingsStack.Screen name="NotificationScreen" component={NotificationScreen} />
      <SettingsStack.Screen name="SOSSettingsScreen" component={SOSSettingsScreen} />
      <SettingsStack.Screen name="LocationSettingsScreen" component={LocationSettingsScreen} />
    </SettingsStack.Navigator>
  );
};


const ActivityStackNavigator = () => {
  const { currentActivity, isActivityRunning, isCompleted } = useSelector((state: RootState) => state.activity);

  // Activity is considered running only if isActivityRunning is true, 
  // currentActivity exists, and remaining_minutes is not zero.
  const remaining = currentActivity?.remaining_minutes;
  const isRunning = isActivityRunning && currentActivity && remaining !== 0 && remaining !== "0" && remaining !== "0.00";

  console.log('ActivityStackNavigator state:', { isRunning, isCompleted, hasActivity: !!currentActivity });

  return (
    <ActivityStack.Navigator key={isRunning && !isCompleted ? "running" : "not-running"} screenOptions={{ headerShown: false }}>
      {isRunning && !isCompleted ? (
        <ActivityStack.Screen name="TrackingActiveScreen" component={TrackingActiveScreen} />
      ) : (
        <>
          <ActivityStack.Screen name="StartActivity" component={ActivityScreen} />
          <ActivityStack.Screen name="SetupActivityScreen" component={SetupActivityScreen} />
          {/* We exclude TrackingActiveScreen here when isCompleted is true to force navigation back to StartActivity */}
          {!isCompleted && (
            <ActivityStack.Screen name="TrackingActiveScreen" component={TrackingActiveScreen} />
          )}
        </>
      )}
    </ActivityStack.Navigator>
  );
};


export const BottomTabNavigator = () => {
  const { isCompleted, setIsCompleted } = useAppContext();
  const reduxIsCompleted = useSelector((state: RootState) => state.activity.isCompleted);

  // Log IsCompleted for debugging as requested
  useEffect(() => {
    console.log('Current isCompleted status (Context):', isCompleted);
    console.log('Current isCompleted status (Redux):', reduxIsCompleted);
  }, [isCompleted, reduxIsCompleted]);

  // Sync Redux isCompleted to Context isCompleted
  useEffect(() => {
    if (reduxIsCompleted && !isCompleted) {
      setIsCompleted(true);
    }
  }, [reduxIsCompleted, isCompleted, setIsCompleted]);

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
      />
      <Tab.Screen
        name="ActivityTab"
        component={ActivityStackNavigator}
      />
      <Tab.Screen
        name="LocationTab"
        component={LocationScreen}
      />
      <Tab.Screen
        name="ContactsTab"
        component={ContactsScreen}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SettingsStackNavigator}
      />
    </Tab.Navigator>
  );
};
