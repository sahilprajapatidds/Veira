import { CompositeNavigationProp, NavigatorScreenParams, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

export type BottomTabParamList = {
  HomeTab: undefined;
  ActivityTab: undefined;
  LocationTab: undefined;
  ContactsTab: undefined;
  SettingsTab: undefined;
};

export type RootStackParamList = {
  Splash: undefined;
  Onboarding: undefined;
  FirstOnboarding: undefined;
  SecondOnboarding: undefined;
  ThirdOnboarding: undefined;

  Login: undefined;
  CreateAccount: undefined;
  VerifyNumber: { phoneNumber: string; fullPhone: string; requireOTP?: boolean };
  AddTrustedContact: undefined;
  AddContact: undefined;
  CustomizeMessage: { fromSettings?: boolean } | undefined;
  EmergencyAlert: undefined;
  SendWarningAlertScreen: undefined;
  StartActivity: undefined;
  SetupActivityScreen: undefined;
  TrackingActiveScreen: undefined;
  ProfileScreen: undefined;
  PrivacyScreen: undefined;
  NotificationScreen: undefined;
  SOSSettingsScreen: undefined;
  LocationSettingsScreen: undefined;
  MainTabs: NavigatorScreenParams<BottomTabParamList>;
  Details: { itemId: number; otherParam?: string };
  Register: { phone?: string; email?: string; password?: string } | undefined;
  AddNewContact: undefined;
  ForgotPassword: undefined;
  AllActivities: undefined;
  ChangePassword: undefined;
};

export type MainTabsNavigationProp = NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;
export type DetailsScreenNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Details'>;
export type DetailsScreenRouteProp = RouteProp<RootStackParamList, 'Details'>;

export type HomeScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'HomeTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;

export type SettingsScreenNavigationProp = CompositeNavigationProp<
  BottomTabNavigationProp<BottomTabParamList, 'SettingsTab'>,
  NativeStackNavigationProp<RootStackParamList>
>;
