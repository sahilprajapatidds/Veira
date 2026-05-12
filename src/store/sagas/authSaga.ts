import { call, put, takeLatest } from 'redux-saga/effects';
import * as types from '../constants/authTypes';
import { loginSuccess, loginFailure, registerSuccess, registerFailure, updateProfileSuccess, updateProfileFailure, logoutSuccess, logoutFailure, getMeSuccess, getMeFailure, verifyOtpSuccess, verifyOtpFailure } from '../actions/authActions';
import { loginApi, registerApi, updateProfileApi, logoutApi, getMeApi, verifyMobileApi } from '../../api/services/authService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { syncAllSettings } from '../slices/settingsSlice';

function* handleLogin(action: any): Generator {
  try {
    console.log('handleLogin saga started ======>>>>', action.payload);
    const response: any = yield call(loginApi, action.payload);
    console.log('response handleLogin =====>>>>', response?.data);

    const payloadData = response?.data?.data || response?.data || {};
    const user = payloadData.user || payloadData;
    const tokenData = payloadData.token || {};
    const token = tokenData.access_token || payloadData.access_token || payloadData.token || '';
    const refreshToken = tokenData.refresh_token || payloadData.refresh_token || '';

    // Save tokens to AsyncStorage
    if (token) {
      yield call([AsyncStorage, 'setItem'], 'userToken', String(token));
      yield call([AsyncStorage, 'setItem'], 'accessToken', String(token));
      yield call([AsyncStorage, 'setItem'], 'refreshToken', String(refreshToken));
    }

    // Update store
    yield put(loginSuccess({ user, token }));
  } catch (error: any) {
    console.log('Error handleLogin =====>>>>', error?.response?.data || error?.message || error);
    const responseData = error?.response?.data;
    const errorMessage = responseData?.error?.message || responseData?.message || error?.message || 'Login failed';
    yield put(loginFailure(errorMessage));
  }
}

function* handleRegister(action: any): Generator {
  try {
    console.log('handleRegister saga started ======>>>>', action.payload);
    const response: any = yield call(registerApi, action.payload);
    console.log('response handleRegister =====>>>>', response?.data);
    
    // Safely extract from potential inner data wrapper (e.g. response.data.data)
    const payloadData = response?.data?.data || response?.data || {};
    const user = payloadData.user || payloadData;
    const tokenData = payloadData.token || {};
    const token = tokenData.access_token || payloadData.access_token || payloadData.token || '';
    const refreshToken = tokenData.refresh_token || payloadData.refresh_token || '';

    // Save token to AsyncStorage
    if (token) {
      yield call([AsyncStorage, 'setItem'], 'userToken', String(token));
      yield call([AsyncStorage, 'setItem'], 'accessToken', String(token));
      yield call([AsyncStorage, 'setItem'], 'refreshToken', String(refreshToken));
    }

    // Update store
    yield put(registerSuccess({ user, token }));
  } catch (error: any) {
    console.log('Error handleRegister =====>>>>', error?.response?.data || error?.message || error);
    
    // Extract message from nested structure: error.response.data.error.message or error.response.data.message
    const responseData = error?.response?.data;
    const errorMessage = responseData?.error?.message || responseData?.message || error?.message || 'Registration failed';
    
    yield put(registerFailure(errorMessage));
  }
}

function* handleVerifyOtp(action: any): Generator {
  try {
    console.log('handleVerifyOtp saga started ======>>>>', action.payload);
    const response: any = yield call(verifyMobileApi, action.payload);
    console.log('response handleVerifyOtp =====>>>>', response?.data);

    const payloadData = response?.data || {};
    const user = payloadData.user || {};
    const tokenData = payloadData.token || {};
    const token = tokenData.access_token || '';
    const refreshToken = tokenData.refresh_token || '';
    const isProfileCompleted = payloadData.is_profile_completed || false;

    if (token) {
      yield call([AsyncStorage, 'setItem'], 'userToken', String(token));
      yield call([AsyncStorage, 'setItem'], 'accessToken', String(token));
      yield call([AsyncStorage, 'setItem'], 'refreshToken', String(refreshToken));
    }

    yield put(verifyOtpSuccess({ user, token, isProfileCompleted }));
  } catch (error: any) {
    console.log('Error handleVerifyOtp =====>>>>', error?.response?.data || error?.message || error);
    const responseData = error?.response?.data;
    const errorMessage = responseData?.error?.message || responseData?.message || error?.message || 'Verification failed';
    yield put(verifyOtpFailure(errorMessage));
  }
}

function* handleUpdateProfile(action: any): Generator {
  try {
    console.log('handleUpdateProfile saga started ======>>>>', action.payload);
    const response: any = yield call(updateProfileApi, action.payload);
    console.log('response handleUpdateProfile =====>>>>', response?.data);

    const updatedData = response?.data?.data || response?.data || action.payload;
    
    yield put(updateProfileSuccess(updatedData));
    // Optional: alert('Profile updated successfully!');
  } catch (error: any) {
    console.log('Error handleUpdateProfile =====>>>>', error?.response?.data || error?.message || error);
    const errorMessage = error?.response?.data?.message || error?.message || 'Profile update failed';
    yield put(updateProfileFailure(errorMessage));
  }
}

function* handleLogout(): Generator {
  try {
    console.log('handleLogout saga started ======>>>>');
    const refreshToken = yield call([AsyncStorage, 'getItem'], 'refreshToken');
    
    if (refreshToken) {
      yield call(logoutApi, String(refreshToken));
    }

    // Clear all auth data from AsyncStorage
    yield call([AsyncStorage, 'removeItem'], 'userToken');
    yield call([AsyncStorage, 'removeItem'], 'accessToken');
    yield call([AsyncStorage, 'removeItem'], 'refreshToken');
    yield call([AsyncStorage, 'removeItem'], 'user');

    yield put(logoutSuccess());
    console.log('Logout successful, tokens cleared');
  } catch (error: any) {
    console.log('Error handleLogout =====>>>>', error?.response?.data || error?.message || error);
    const errorMessage = error?.response?.data?.message || error?.message || 'Logout failed';
    yield put(logoutFailure(errorMessage));
    // Even if API fails, we should move the user out of the app
    yield put(logoutSuccess());
  }
}

function* handleGetMe(): Generator {
    try {
        console.log('handleGetMe saga started ======>>>>');
        const response: any = yield call(getMeApi);
        console.log('response handleGetMe =====>>>>', response?.data);

        const userData = response?.data?.data || response?.data || {};
        const isProfileCompleted = !!(userData.name && userData.email);
        yield put(getMeSuccess({ ...userData, isProfileCompleted }));

        // Sync settings to settingsSlice if available in the response
        // Assuming settings are either top-level or within a settings key
        const settingsData = userData.settings || userData;
        yield put(syncAllSettings(settingsData));
    } catch (error: any) {
        console.log('Error handleGetMe =====>>>>', error?.message || error);
        
        // Fallback: If it's a potential session issue, try a manual refresh once
        if (error.message === 'Network Error' || error.response?.status === 401) {
            try {
                const refreshToken = yield call([AsyncStorage, 'getItem'], 'refreshToken');
                if (refreshToken) {
                    const { refreshApi } = yield import('../../api/services/authService');
                    const refreshResponse: any = yield call(refreshApi, String(refreshToken));
                    const newToken = refreshResponse.data?.data?.access_token || refreshResponse.data?.access_token;
                    
                    if (newToken) {
                        yield call([AsyncStorage, 'setItem'], 'userToken', String(newToken));
                        const retryResponse: any = yield call(getMeApi);
                        const userData = retryResponse?.data?.data || retryResponse?.data || {};
                        yield put(getMeSuccess({ ...userData, isProfileCompleted: !!(userData.name && userData.email) }));
                        return;
                    }
                }
            } catch (refreshError) {
                console.log('Manual refresh fallback failed:', refreshError);
            }
        }

        const errorMessage = error?.response?.data?.message || error?.message || 'Failed to fetch user data';
        yield put(getMeFailure(errorMessage));
    }
}

export function* authSaga() {
  yield takeLatest(types.LOGIN_REQUEST, handleLogin);
  yield takeLatest(types.REGISTER_REQUEST, handleRegister);
  yield takeLatest(types.VERIFY_OTP_REQUEST, handleVerifyOtp);
  yield takeLatest(types.UPDATE_PROFILE_REQUEST, handleUpdateProfile);
  yield takeLatest(types.LOGOUT_REQUEST, handleLogout);
  yield takeLatest(types.GET_ME_REQUEST, handleGetMe);
}
