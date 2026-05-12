import * as types from '../constants/authTypes';

interface AuthState {
  user: any | null;
  token: string | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  profileSuccess: boolean;
  isProfileCompleted: boolean;
}

const initialState: AuthState = {
  user: null,
  token: null,
  loading: false,
  error: null,
  isAuthenticated: false,
  profileSuccess: false,
  isProfileCompleted: false,
};

const authReducer = (state = initialState, action: any): AuthState => {
  switch (action.type) {
    case types.LOGIN_REQUEST:
    case types.REGISTER_REQUEST:
    case types.UPDATE_PROFILE_REQUEST:
    case types.LOGOUT_REQUEST:
    case types.GET_ME_REQUEST:
    case types.VERIFY_OTP_REQUEST:
      return {
        ...state,
        loading: true,
        error: null,
        profileSuccess: false,
      };
    case types.LOGIN_SUCCESS:
    case types.REGISTER_SUCCESS:
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        // Only set to true if user data is provided and complete, otherwise preserve current state
        isProfileCompleted: action.payload.user && action.payload.user.email ? true : state.isProfileCompleted,
      };
    case types.VERIFY_OTP_SUCCESS:
      return {
        ...state,
        loading: false,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        isProfileCompleted: action.payload.isProfileCompleted,
      };
    case types.GET_ME_SUCCESS:
      return {
        ...state,
        loading: false,
        user: { ...state.user, ...action.payload },
        isProfileCompleted: action.payload.isProfileCompleted ?? state.isProfileCompleted,
      };
    case types.UPDATE_PROFILE_SUCCESS:
      return {
        ...state,
        loading: false,
        user: { ...state.user, ...action.payload },
        profileSuccess: true,
      };
    case types.REFRESH_TOKENS_SUCCESS:
      return {
        ...state,
        token: action.payload.token,
        isAuthenticated: true,
      };

    case types.LOGIN_FAILURE:
    case types.REGISTER_FAILURE:
    case types.UPDATE_PROFILE_FAILURE:
    case types.LOGOUT_FAILURE:
    case types.GET_ME_FAILURE:
    case types.VERIFY_OTP_FAILURE:
      return {
        ...state,
        loading: false,
        error: action.payload,
      };
    case types.RESET_AUTH_STATUS:
      return {
        ...state,
        error: null,
        profileSuccess: false,
      };
    case types.LOGOUT_SUCCESS:
      return {
        ...initialState,
      };
    default:
      return state;
  }
};

export default authReducer;
