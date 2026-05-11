import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface ActivityState {
  currentActivity: any | null;
  activitiesList: any[];
  trustedContacts: any[];
  isActivityRunning: boolean;
  loading: boolean;
  error: string | null;
  addContactSuccess: boolean;
  updateSuccess: boolean;
  deleteSuccess: boolean;
  homeData: any | null;
  userLocation: { lat: number; long: number } | null;
  contactsPagination: {
    currentPage: number;
    lastPage: number;
  };
  isCompleted: boolean;
}

const initialState: ActivityState = {
  currentActivity: null,
  activitiesList: [],
  trustedContacts: [],
  isActivityRunning: false,
  loading: false,
  error: null,
  addContactSuccess: false,
  updateSuccess: false,
  deleteSuccess: false,
  homeData: null,
  contactsPagination: {
    currentPage: 1,
    lastPage: 1,
  },
  userLocation: null,
  isCompleted: false,
};

const activitySlice = createSlice({
  name: 'activity',
  initialState,
  reducers: {
    fetchCurrentActivityRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchCurrentActivitySuccess: (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.currentActivity = action.payload;
      state.isActivityRunning = !!action.payload;
      
      // If activity exists and remaining minutes is 0, set isCompleted to true
      const remaining = action.payload?.remaining_minutes;
      if (action.payload && (remaining === 0 || remaining === "0" || remaining === "0.00")) {
        state.isCompleted = true;
      } else if (action.payload) {
        state.isCompleted = false; // Reset if activity is running with time
      }
    },
    fetchCurrentActivityFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchActivitiesRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchActivitiesSuccess: (state, action: PayloadAction<any[]>) => {
      state.loading = false;
      state.activitiesList = action.payload;
    },
    fetchActivitiesFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    fetchTrustedContactsRequest: (state, _action: PayloadAction<{ page: number } | undefined>) => {
      state.loading = true;
      state.error = null;
    },
    fetchTrustedContactsSuccess: (state, action: PayloadAction<{ data: any[], current_page: number, last_page: number } | any[]>) => {
      state.loading = false;
      
      // Handle both paginated response and simple array response
      const incomingData = Array.isArray(action.payload) ? action.payload : (action.payload as any).data || [];
      const pagination = Array.isArray(action.payload) ? null : action.payload as any;

      if (pagination && pagination.current_page > 1) {
        state.trustedContacts = [...state.trustedContacts, ...incomingData];
      } else {
        state.trustedContacts = incomingData;
      }

      if (pagination) {
        state.contactsPagination = {
          currentPage: pagination.current_page,
          lastPage: pagination.last_page,
        };
      }
    },

    fetchTrustedContactsFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    startActivityRequest: (state, action: PayloadAction<any>) => {
      state.loading = true;
      state.error = null;
    },
    startActivitySuccess: (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.currentActivity = action.payload;
      state.isActivityRunning = true;
      state.isCompleted = false; // Reset when new activity starts
    },
    startActivityFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    endActivityRequest: (state, action: PayloadAction<{ id: number | string, location: any, auto_send_end_message?: string }>) => {
      state.loading = true;
      state.error = null;
    },
    endActivitySuccess: (state) => {
      state.loading = false;
      state.currentActivity = null;
      state.isActivityRunning = false;
      state.isCompleted = true; // Set to true when Cancel/End API is successful
    },
    endActivityFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    sendSosRequest: (state, action: PayloadAction<{ activityId: number | string, location: any }>) => {
      state.loading = true;
      state.error = null;
    },
    sendSosSuccess: (state) => {
      state.loading = false;
    },
    sendSosFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    sendWarningRequest: (state, action: PayloadAction<{ activityId: number | string, location: any }>) => {
      state.loading = true;
      state.error = null;
    },
    sendWarningSuccess: (state) => {
      state.loading = false;
    },
    sendWarningFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    addTrustedContactRequest: (state, action: PayloadAction<any>) => {
      state.loading = true;
      state.error = null;
      state.addContactSuccess = false;
    },
    addTrustedContactSuccess: (state) => {
      state.loading = false;
      state.addContactSuccess = true;
    },
    addTrustedContactFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
      state.addContactSuccess = false;
    },
    resetAddContactSuccess: (state) => {
      state.addContactSuccess = false;
    },
    deleteTrustedContactRequest: (state, _action: PayloadAction<number | string>) => {
      state.loading = true;
      state.error = null;
      state.deleteSuccess = false;
    },
    deleteTrustedContactSuccess: (state) => {
      state.loading = false;
      state.deleteSuccess = true;
    },
    deleteTrustedContactFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    updateTrustedContactRequest: (state, _action: PayloadAction<{ id: number | string, data: any }>) => {
      state.loading = true;
      state.error = null;
      state.updateSuccess = false;
    },
    updateTrustedContactSuccess: (state) => {
      state.loading = false;
      state.updateSuccess = true;
    },
    updateTrustedContactFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    resetActivitySuccess: (state) => {
      state.addContactSuccess = false;
      state.updateSuccess = false;
      state.deleteSuccess = false;
    },
    fetchHomeDataRequest: (state) => {
      state.loading = true;
      state.error = null;
    },
    fetchHomeDataSuccess: (state, action: PayloadAction<any>) => {
      state.loading = false;
      state.homeData = action.payload;
    },
    fetchHomeDataFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
    setUserLocation: (state, action: PayloadAction<{ lat: number; long: number }>) => {
      state.userLocation = action.payload;
    },
    setIsCompleted: (state, action: PayloadAction<boolean>) => {
      state.isCompleted = action.payload;
    },
  },
});

export const {
  fetchCurrentActivityRequest,
  fetchCurrentActivitySuccess,
  fetchCurrentActivityFailure,
  fetchActivitiesRequest,
  fetchActivitiesSuccess,
  fetchActivitiesFailure,
  fetchTrustedContactsRequest,
  fetchTrustedContactsSuccess,
  fetchTrustedContactsFailure,
  startActivityRequest,
  startActivitySuccess,
  startActivityFailure,
  endActivityRequest,
  endActivitySuccess,
  endActivityFailure,
  sendSosRequest,
  sendSosSuccess,
  sendSosFailure,
  sendWarningRequest,
  sendWarningSuccess,
  sendWarningFailure,
  addTrustedContactRequest,
  addTrustedContactSuccess,
  addTrustedContactFailure,
  resetAddContactSuccess,
  deleteTrustedContactRequest,
  deleteTrustedContactSuccess,
  deleteTrustedContactFailure,
  updateTrustedContactRequest,
  updateTrustedContactSuccess,
  updateTrustedContactFailure,
  resetActivitySuccess,
  fetchHomeDataRequest,
  fetchHomeDataSuccess,
  fetchHomeDataFailure,
  setUserLocation,
  setIsCompleted,
} = activitySlice.actions;




export default activitySlice.reducer;
