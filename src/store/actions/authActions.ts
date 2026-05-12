import * as types from '../constants/authTypes';

export const loginRequest = (payload: any) => ({
  type: types.LOGIN_REQUEST,
  payload,
});

export const loginSuccess = (payload: { user: any; token: string }) => ({
  type: types.LOGIN_SUCCESS,
  payload,
});

export const loginFailure = (payload: string) => ({
  type: types.LOGIN_FAILURE,
  payload,
});

export const registerRequest = (payload: any) => ({
  type: types.REGISTER_REQUEST,
  payload,
});

export const registerSuccess = (payload: { user: any; token: string }) => ({
  type: types.REGISTER_SUCCESS,
  payload,
});

export const registerFailure = (payload: string) => ({
  type: types.REGISTER_FAILURE,
  payload,
});

export const logoutRequest = () => ({
  type: types.LOGOUT_REQUEST,
});

export const logoutSuccess = () => ({
  type: types.LOGOUT_SUCCESS,
});

export const logoutFailure = (payload: string) => ({
  type: types.LOGOUT_FAILURE,
  payload,
});

export const getMeRequest = () => ({
  type: types.GET_ME_REQUEST,
});

export const getMeSuccess = (payload: any) => ({
  type: types.GET_ME_SUCCESS,
  payload,
});

export const getMeFailure = (payload: string) => ({
  type: types.GET_ME_FAILURE,
  payload,
});

export const refreshTokensSuccess = (payload: { token: string; refreshToken: string }) => ({
  type: types.REFRESH_TOKENS_SUCCESS,
  payload,
});

export const verifyOtpRequest = (payload: any) => ({
  type: types.VERIFY_OTP_REQUEST,
  payload,
});

export const verifyOtpSuccess = (payload: { user: any; token: string; isProfileCompleted: boolean }) => ({
  type: types.VERIFY_OTP_SUCCESS,
  payload,
});

export const verifyOtpFailure = (payload: string) => ({
  type: types.VERIFY_OTP_FAILURE,
  payload,
});




export const updateProfileRequest = (payload: any) => ({
  type: types.UPDATE_PROFILE_REQUEST,
  payload,
});

export const updateProfileSuccess = (payload: any) => ({
  type: types.UPDATE_PROFILE_SUCCESS,
  payload,
});

export const updateProfileFailure = (payload: string) => ({
  type: types.UPDATE_PROFILE_FAILURE,
  payload,
});

export const resetAuthStatus = () => ({
  type: types.RESET_AUTH_STATUS,
});

