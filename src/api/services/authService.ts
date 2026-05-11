import apiClient from '../client';
import { ENDPOINTS } from '../endpoints';
import AsyncStorage from '@react-native-async-storage/async-storage';

export const loginApi = async (data: any) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    formData.append(key, data[key]);
  });

  return await apiClient.post(ENDPOINTS.LOGIN, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Accept: 'application/json',
    },
  });
};

export const registerApi = async (data: any) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    formData.append(key, data[key]);
  });

  return await apiClient.post(ENDPOINTS.REGISTER, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Accept: 'application/json',
    },
  });
};

export const sentOtpApi = async (data: any) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    formData.append(key, data[key]);
  });

  try {
    const response = await apiClient.post(ENDPOINTS.SENT_OTP, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Accept: 'application/json',
      },
    });
    console.log('Sent OTP API Response:', response.data);
    return response;
  } catch (error: any) {
    console.log('Sent OTP API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const verifyMobileApi = async (data: any) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    formData.append(key, data[key]);
  });

  try {
    const response = await apiClient.post(ENDPOINTS.VERIFY_MOBILE, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        Accept: 'application/json',
      },
    });
    console.log('Verify Mobile API Response:', response.data);
    return response;
  } catch (error: any) {
    console.log('Verify Mobile API Error:', error.response?.data || error.message);
    throw error;
  }
};

export const addTrustedContactApi = async (data: any) => {
  const formData = new FormData();
  Object.keys(data).forEach((key) => {
    if (key === 'alert_levels' && Array.isArray(data[key])) {
      data[key].forEach((level: string) => {
        formData.append('alert_levels[]', level);
      });
    } else {
      formData.append(key, data[key]);
    }
  });

  return await apiClient.post(ENDPOINTS.TRUSTED_CONTACT, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Accept: 'application/json',
    },
  });
};

export const getTrustedContactsApi = async (page: number = 1) => {
    return await apiClient.get(`${ENDPOINTS.GET_TRUSTED_CONTACTS}?page=${page}`);
};

export const updateSettingsApi = async (settingsData: any) => {
    const formData = new FormData();
    
    // settingsData structure: { privacy: {...}, notification: {...}, sos: {...}, location: {...} }
    Object.keys(settingsData).forEach((category) => {
        formData.append('setting_name[]', category);
        const categoryData = settingsData[category];
        Object.keys(categoryData).forEach((field) => {
            const value = categoryData[field];
            // Format: setting_value[category][field]
            formData.append(`setting_value[${category}][${field}]`, value.toString());
        });
    });

    return await apiClient.post(ENDPOINTS.UPDATE_SETTINGS, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            Accept: 'application/json',
        },
    });
};

export const updateMessageSettingsApi = async (data: any) => {
    const params = new URLSearchParams();
    Object.keys(data).forEach((key) => {
        params.append(key, data[key].toString());
    });

    return await apiClient.post(ENDPOINTS.UPDATE_MESSAGE_SETTINGS, params.toString(), {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
        },
    });
};

export const updateProfileApi = async (data: any) => {
    const formData = new FormData();
    Object.keys(data).forEach((key) => {
        if (key === 'avatar' && data[key] && typeof data[key] === 'object') {
            formData.append(key, data[key]);
        } else {
            formData.append(key, data[key].toString());
        }
    });

    return await apiClient.post(ENDPOINTS.UPDATE_PROFILE, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            Accept: 'application/json',
        },
    });
};

export const logoutApi = async (refreshToken: string) => {
    const formData = new FormData();
    formData.append('refresh_token', refreshToken);

    return await apiClient.post(ENDPOINTS.LOGOUT, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            Accept: 'application/json',
        },
    });
};

export const getMeApi = async () => {
    return await apiClient.get(ENDPOINTS.GET_ME, {
        headers: {
            Accept: 'application/json',
        },
    });
};

export const refreshApi = async (refreshToken: string) => {
    const formData = new FormData();
    formData.append('refresh_token', refreshToken);

    const currentToken = await AsyncStorage.getItem('userToken');

    return await apiClient.post(ENDPOINTS.REFRESH, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            Accept: 'application/json',
            'Authorization': `Bearer ${currentToken}`
        },
    });
};

export const forgotPasswordApi = async (email: string) => {
    const formData = new FormData();
    formData.append('email', email);

    return await apiClient.post(ENDPOINTS.FORGOT_PASSWORD, formData, {
        headers: {
            'Content-Type': 'multipart/form-data',
            Accept: 'application/json',
        },
    });
};

export const deleteTrustedContactApi = async (id: number | string) => {
    return await apiClient.delete(`${ENDPOINTS.TRUSTED_CONTACT}/${id}`);
};

export const updateTrustedContactApi = async (id: number | string, data: any) => {
    // Using URLSearchParams for x-www-form-urlencoded as requested
    const params = new URLSearchParams();
    Object.keys(data).forEach(key => {
        if (Array.isArray(data[key])) {
            data[key].forEach((val: string) => {
                params.append(`${key}[]`, val);
            });
        } else {
            params.append(key, data[key]);
        }
    });

    return await apiClient.put(`${ENDPOINTS.TRUSTED_CONTACT}/${id}`, params.toString(), {
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
        },
    });
};










