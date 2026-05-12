import apiClient from '../client';
import { ENDPOINTS } from '../endpoints';

export const getCurrentActivityApi = async () => {
  return await apiClient.get(ENDPOINTS.CURRENT_RUNNING_ACTIVITY);
};

export const startActivityApi = async (data: any) => {
  return await apiClient.post(ENDPOINTS.START_ACTIVITY, data, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Accept: 'application/json',
    },
  });
};

export const endActivityApi = async (id: number | string, locationData: any, endMessage?: string) => {
  const formData = new FormData();
  if (locationData && typeof locationData === 'object') {
    formData.append('ending_location[lat]', locationData.lat.toString());
    formData.append('ending_location[long]', locationData.long.toString());
  }
  if (endMessage) {
    formData.append('auto_send_end_message', endMessage);
  }

  return await apiClient.post(`${ENDPOINTS.END_ACTIVITY}/${id}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Accept: 'application/json',
    },
  });
};

export const getActivitiesApi = async () => {
  return await apiClient.get(ENDPOINTS.GET_ACTIVITIES);
};

export const sendSosApi = async (activityId: number | string, location: { lat: number, long: number }) => {
  const formData = new FormData();
  formData.append('lat', location.lat.toString());
  formData.append('long', location.long.toString());

  return await apiClient.post(`${ENDPOINTS.SEND_SOS}/${activityId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Accept: 'application/json',
    }
  });
};

export const sendWarningApi = async (activityId: number | string, location: { lat: number, long: number }) => {
  const formData = new FormData();
  formData.append('lat', location.lat.toString());
  formData.append('long', location.long.toString());

  return await apiClient.post(`${ENDPOINTS.SEND_WARNING}/${activityId}`, formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
      Accept: 'application/json',
    }
  });
};

export const getHomeDataApi = async () => {
  return await apiClient.get(ENDPOINTS.HOME_DATA);
};


