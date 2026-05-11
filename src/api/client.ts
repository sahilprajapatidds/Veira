import axios from 'axios';
import { BASE_URL, ENDPOINTS } from './endpoints';
import AsyncStorage from '@react-native-async-storage/async-storage';

const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

let isRefreshing = false;
let failedQueue: any[] = [];

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

apiClient.interceptors.request.use(
  async (config: any) => {
    // Check both userToken and accessToken (standardizing on userToken)
    const token = await AsyncStorage.getItem('userToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    console.log('API Error:', error.message, 'Status:', error.response?.status, 'URL:', originalRequest?.url);

    // Do not attempt to refresh token for public auth endpoints
    const publicEndpoints = [
      ENDPOINTS.LOGIN,
      ENDPOINTS.REGISTER,
      ENDPOINTS.SENT_OTP,
      ENDPOINTS.VERIFY_MOBILE,
      ENDPOINTS.FORGOT_PASSWORD
    ];

    const isPublicEndpoint = publicEndpoints.some(endpoint => 
      originalRequest.url && originalRequest.url.includes(endpoint)
    );

    if (error.response?.status === 401 && !originalRequest._retry && !isPublicEndpoint) {
      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = 'Bearer ' + token;
            return apiClient(originalRequest);
          })
          .catch((err) => {
            return Promise.reject(err);
          });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = await AsyncStorage.getItem('refreshToken');
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        const formData = new FormData();
        formData.append('refresh_token', refreshToken);

        // Fetch the current token to include in the Authorization header as per backend requirements
        const currentToken = await AsyncStorage.getItem('userToken');

        // Use a clean axios instance to avoid interceptor loops
        const response = await axios.post(`${BASE_URL}${ENDPOINTS.REFRESH}`, formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
            'Accept': 'application/json',
            'Authorization': `Bearer ${currentToken}`
          },
        });

        const { access_token, refresh_token } = response.data?.data || response.data;
        const newToken = access_token || response.data?.token;

        if (newToken) {
          await AsyncStorage.setItem('userToken', newToken);
          await AsyncStorage.setItem('accessToken', newToken);
          if (refresh_token) {
            await AsyncStorage.setItem('refreshToken', refresh_token);
          }

          apiClient.defaults.headers.common.Authorization = `Bearer ${newToken}`;
          originalRequest.headers.Authorization = `Bearer ${newToken}`;

          processQueue(null, newToken);
          return apiClient(originalRequest);
        }
      } catch (refreshError: any) {
        console.log('Token Refresh Failed:', refreshError.message);
        processQueue(refreshError, null);
        
        // Logout user if refresh fails
        await Promise.all([
          AsyncStorage.removeItem('userToken'),
          AsyncStorage.removeItem('accessToken'),
          AsyncStorage.removeItem('refreshToken'),
          AsyncStorage.removeItem('user')
        ]);
        
        // Dispatch logout to clear Redux state and trigger global navigation reset
        const { default: store } = await import('../store');
        const { logoutSuccess } = await import('../store/actions/authActions');
        store.dispatch(logoutSuccess());
        
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
