export const BASE_URL = 'https://veira.tech/api';

export const ENDPOINTS = {
  LOGIN: '/login', // updated assuming it matches the new baseUrl
  REGISTER: '/register',
  GET_USER_PROFILE: '/user/profile',
  SENT_OTP: '/sent-otp',
  VERIFY_MOBILE: '/verify-mobile',
  TRUSTED_CONTACT: '/trusted-contact',
  CURRENT_RUNNING_ACTIVITY: '/current-running-activity',
  START_ACTIVITY: '/start-activity',
  END_ACTIVITY: '/end-activity',
  GET_ACTIVITIES: '/activities',
  GET_TRUSTED_CONTACTS: '/trusted-contact',
  SEND_SOS: '/activity/send-sos',
  SEND_WARNING: '/activity/send-warning',
  UPDATE_SETTINGS: '/update-general-settings',
  UPDATE_MESSAGE_SETTINGS: '/update-settings',
  UPDATE_PROFILE: '/update-profile',
  LOGOUT: '/logout',
  GET_ME: '/me',
  REFRESH: '/refresh',
  FORGOT_PASSWORD: '/forgot-password',
  HOME_DATA: '/home'
};
