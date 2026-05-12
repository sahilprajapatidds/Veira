import { call, put, takeLatest, select } from 'redux-saga/effects';
import Toast from 'react-native-toast-message';
import {
  fetchCurrentActivityRequest, fetchCurrentActivitySuccess, fetchCurrentActivityFailure,
  startActivityRequest, startActivitySuccess, startActivityFailure,
  endActivityRequest, endActivitySuccess, endActivityFailure,
  fetchActivitiesRequest, fetchActivitiesSuccess, fetchActivitiesFailure,
  fetchTrustedContactsRequest, fetchTrustedContactsSuccess, fetchTrustedContactsFailure,
  sendSosRequest, sendSosSuccess, sendSosFailure,
  sendWarningRequest, sendWarningSuccess, sendWarningFailure,
  addTrustedContactRequest, addTrustedContactSuccess, addTrustedContactFailure,
  deleteTrustedContactRequest, deleteTrustedContactSuccess, deleteTrustedContactFailure,
  updateTrustedContactRequest, updateTrustedContactSuccess, updateTrustedContactFailure,
  fetchHomeDataRequest, fetchHomeDataSuccess, fetchHomeDataFailure
} from '../slices/activitySlice';
import { getCurrentActivityApi, startActivityApi, endActivityApi, getActivitiesApi, sendSosApi, sendWarningApi, getHomeDataApi } from '../../api/services/activityService';
import { getTrustedContactsApi, addTrustedContactApi, deleteTrustedContactApi, updateTrustedContactApi } from '../../api/services/authService';
import { RootState } from '../rootReducer';

function* handleUpdateTrustedContact(action: any): Generator {
  try {
    console.log('handleUpdateTrustedContact saga started ======>>>>', action.payload);
    const { id, data } = action.payload;
    yield call(updateTrustedContactApi, id, data);
    yield put(updateTrustedContactSuccess());

    // Refresh the list to reflect updates
    yield put(fetchTrustedContactsRequest({ page: 1 }));
  } catch (error: any) {
    console.log('Error handleUpdateTrustedContact =====>>>>', error?.response?.data || error?.message || error);
    const errorMessage = error?.response?.data?.message || 'Failed to update trusted contact';
    yield put(updateTrustedContactFailure(errorMessage));
  }
}


function* handleDeleteTrustedContact(action: any): Generator {
  try {
    console.log('handleDeleteTrustedContact saga started ======>>>>', action.payload);
    yield call(deleteTrustedContactApi, action.payload);
    yield put(deleteTrustedContactSuccess());

    // Refresh the list
    yield put(fetchTrustedContactsRequest({ page: 1 }));
  } catch (error: any) {
    console.log('Error handleDeleteTrustedContact =====>>>>', error?.response?.data || error?.message || error);
    const errorMessage = error?.response?.data?.message || 'Failed to delete contact';
    yield put(deleteTrustedContactFailure(errorMessage));
  }
}


function* handleAddTrustedContact(action: any): Generator {
  try {
    console.log('handleAddTrustedContact saga started ======>>>>', action.payload);
    yield call(addTrustedContactApi, action.payload);
    yield put(addTrustedContactSuccess());

    // Refresh the trusted contacts list automatically
    yield put(fetchTrustedContactsRequest());
  } catch (error: any) {
    console.log('Error handleAddTrustedContact =====>>>>', error?.response?.data || error?.message || error);

    let errorMessage = 'Failed to add trusted contact';
    if (error?.response?.data) {
      if (error.response.data.errors) {
        const firstErrorNode = Object.values(error.response.data.errors)[0] as string[];
        errorMessage = firstErrorNode[0] || error.response.data.message;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      }
    } else if (error?.message) {
      errorMessage = error.message;
    }

    yield put(addTrustedContactFailure(errorMessage));
  }
}


function* handleFetchCurrentActivity(): Generator {
  try {
    console.log('handleFetchCurrentActivity saga started');
    const response: any = yield call(getCurrentActivityApi);
    console.log('Fetch Current Activity Response ======>>>>', response?.data);
    const activityData = response?.data?.data || response?.data;
    yield put(fetchCurrentActivitySuccess(activityData));

    // Check if activity is running but timer is 0
    if (activityData && (activityData.remaining_minutes === 0 || activityData.remaining_minutes === "0" || activityData.remaining_minutes === "0.00")) {
      console.log('--- AUTO ENDING ACTIVITY (Remaining minutes is 0) ---');
      const state: any = yield select((state: RootState) => state);
      
      const activityId = activityData.id;
      const location = state.activity.userLocation || { lat: 21.218289, long: 72.814266 };
      const endMessage = state.settings.messages?.end_activity_message || 'Activity ended automatically as time expired.';
      
      yield put(endActivityRequest({
        id: activityId,
        location: location,
        auto_send_end_message: endMessage
      }));
    }
  } catch (error: any) {
    console.log('Error handleFetchCurrentActivity =====>>>>', error?.response?.data || error?.message || error);

    let errorMessage = 'Failed to fetch current activity';
    if (error?.response?.data) {
      if (error.response.data.error?.message) {
        errorMessage = error.response.data.error.message;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      }
    }
    yield put(fetchCurrentActivityFailure(errorMessage));
  }
}

function* handleFetchActivities(): Generator {
  try {
    console.log('handleFetchActivities saga started');
    const response: any = yield call(getActivitiesApi);
    console.log('Fetch Activities Response ======>>>>', response?.data);
    const data = response?.data?.data || response?.data;
    yield put(fetchActivitiesSuccess(data));
  } catch (error: any) {
    console.log('Error handleFetchActivities =====>>>>', error?.response?.data || error?.message || error);

    let errorMessage = 'Failed to fetch activities';
    if (error?.response?.data) {
      if (error.response.data.error?.message) {
        errorMessage = error.response.data.error.message;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      }
    }
    yield put(fetchActivitiesFailure(errorMessage));
  }
}

function* handleFetchTrustedContacts(action: any): Generator {
  try {
    const page = action.payload?.page || 1;
    const response: any = yield call(getTrustedContactsApi, page);
    const data = response?.data?.data || response?.data;
    yield put(fetchTrustedContactsSuccess(data));
  } catch (error: any) {
    const errorMessage = error?.response?.data?.message || 'Failed to fetch trusted contacts';
    yield put(fetchTrustedContactsFailure(errorMessage));
  }
}


function* handleSendSos(action: any): Generator {
  try {
    console.log('handleSendSos saga started ======>>>>', action.payload);
    const { activityId, location } = action.payload;
    const response: any = yield call(sendSosApi, activityId, location);
    console.log('Send SOS Response ======>>>>', response?.data);
    yield put(sendSosSuccess());
    Toast.show({
      type: 'success',
      text1: 'SOS Alert Sent',
      text2: 'Your trusted contacts have been notified with your live location.',
    });
  } catch (error: any) {
    console.log('Error handleSendSos =====>>>>', error?.response?.data || error?.message || error);

    let errorMessage = 'Failed to send SOS';
    if (error?.response?.data) {
      if (error.response.data.error?.message) {
        errorMessage = error.response.data.error.message;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      }
    }
    yield put(sendSosFailure(errorMessage));
    Toast.show({
      type: 'error',
      text1: 'SOS Error',
      text2: errorMessage,
    });
  }
}

function* handleSendWarning(action: any): Generator {
  try {
    console.log('handleSendWarning saga started ======>>>>', action.payload);
    const { activityId, location } = action.payload;
    const response: any = yield call(sendWarningApi, activityId, location);
    console.log('Send Warning Response ======>>>>', response?.data);
    yield put(sendWarningSuccess());
    Toast.show({
      type: 'success',
      text1: 'Warning Sent',
      text2: 'A discreet warning has been sent to your trusted contacts.',
    });
  } catch (error: any) {
    console.log('Error handleSendWarning =====>>>>', error?.response?.data || error?.message || error);

    let errorMessage = 'Failed to send warning';
    if (error?.response?.data) {
      if (error.response.data.error?.message) {
        errorMessage = error.response.data.error.message;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      }
    }
    yield put(sendWarningFailure(errorMessage));
    Toast.show({
      type: 'error',
      text1: 'Warning Error',
      text2: errorMessage,
    });
  }
}

function* handleStartActivity(action: any): Generator {
  try {
    console.log('Sending Start Activity Payload ======>>>>', action.payload);
    const response: any = yield call(startActivityApi, action.payload);
    console.log('Start Activity Response ======>>>>', response?.data);
    const activityData = response?.data?.data || response?.data;
    yield put(startActivitySuccess(activityData));
  } catch (error: any) {
    console.log('Start Activity Error Payload ======>>>>', error?.response?.data || error?.message || error);

    let errorMessage = 'Failed to start activity';
    if (error?.response?.data) {
      if (error.response.data.error?.message) {
        errorMessage = error.response.data.error.message;
      } else if (error.response.data.errors) {
        // Unpack Laravel validation errors
        const firstErrorNode = Object.values(error.response.data.errors)[0] as string[];
        errorMessage = firstErrorNode[0] || error.response.data.message;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      }
    } else if (error?.message) {
      errorMessage = error.message;
    }

    yield put(startActivityFailure(errorMessage));
  }
}

function* handleEndActivity(action: any): Generator {
  try {
    console.log('handleEndActivity action payload ======>>>>', action.payload);
    const { id, location, auto_send_end_message } = action.payload;
    const response: any = yield call(endActivityApi, id, location, auto_send_end_message);
    console.log('End Activity Response ======>>>>', response?.data);
    yield put(endActivitySuccess());
  } catch (error: any) {
    console.log('Error handleEndActivity =====>>>>', error?.response?.data || error?.message || error);

    let errorMessage = 'Failed to end activity';
    if (error?.response?.data) {
      if (error.response.data.error?.message) {
        errorMessage = error.response.data.error.message;
      } else if (error.response.data.message) {
        errorMessage = error.response.data.message;
      }
    }
    yield put(endActivityFailure(errorMessage));
  }
}

function* handleFetchHomeData(): Generator {
  try {
    console.log('handleFetchHomeData saga started');
    const response: any = yield call(getHomeDataApi);
    console.log('Fetch Home Data Response ======>>>>', response?.data);
    const data = response?.data?.data || response?.data;
    yield put(fetchHomeDataSuccess(data));
  } catch (error: any) {
    console.log('Error handleFetchHomeData =====>>>>', error?.response?.data || error?.message || error);
    let errorMessage = 'Failed to fetch home data';
    if (error?.response?.data?.message) {
      errorMessage = error.response.data.message;
    }
    yield put(fetchHomeDataFailure(errorMessage));
  }
}

export function* activitySaga() {
  yield takeLatest(fetchCurrentActivityRequest.type, handleFetchCurrentActivity);
  yield takeLatest(fetchActivitiesRequest.type, handleFetchActivities);
  yield takeLatest(fetchTrustedContactsRequest.type, handleFetchTrustedContacts);
  yield takeLatest(sendSosRequest.type, handleSendSos);
  yield takeLatest(sendWarningRequest.type, handleSendWarning);
  yield takeLatest(startActivityRequest.type, handleStartActivity);
  yield takeLatest(endActivityRequest.type, handleEndActivity);
  yield takeLatest(addTrustedContactRequest.type, handleAddTrustedContact);
  yield takeLatest(deleteTrustedContactRequest.type, handleDeleteTrustedContact);
  yield takeLatest(updateTrustedContactRequest.type, handleUpdateTrustedContact);
  yield takeLatest(fetchHomeDataRequest.type, handleFetchHomeData);
}



