import { all, call, put, takeLatest } from 'redux-saga/effects';
import { 
  updateSettingsRequest, 
  updateMessageSettingsRequest,
  updateSettingsSuccess, 
  updateSettingsFailure 
} from '../slices/settingsSlice';
import { updateSettingsApi, updateMessageSettingsApi } from '../../api/services/authService';

function* handleUpdateSettings(action: any): Generator {
  try {
    const { category, settings } = action.payload;
    const apiPayload = { [category]: settings };
    
    console.log('====== SETTINGS SAGA: TRIGGERING API ======');
    console.log('Payload:', apiPayload);

    const response: any = yield call(updateSettingsApi, apiPayload);
    
    console.log('====== SETTINGS SAGA: API SUCCESS ======');
    console.log('Response:', response?.data);

    const userObj = response?.data?.data || response?.data;
    let newSettings = settings;

    // Securely ingest the exact category block if backend echoes a full deep user config tree
    if (userObj?.general_settings && userObj.general_settings[category]) {
        newSettings = userObj.general_settings[category];
    } else if (userObj && userObj[category]) {
        newSettings = userObj[category];
    }

    yield put(updateSettingsSuccess({ category, settings: newSettings }));

  } catch (error: any) {
    console.log('====== SETTINGS SAGA: API FAILURE ======');
    console.log('Error:', error?.response?.data || error?.message || error);
    
    let errorMessage = 'Failed to update general settings';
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
    
    yield put(updateSettingsFailure(errorMessage));
  }
}

function* handleUpdateMessageSettings(action: any): Generator {
  try {
    const settings = action.payload; // Flat object
    yield call(updateMessageSettingsApi, settings);
    yield put(updateSettingsSuccess({ category: 'messages', settings }));
    console.log('Settings updated successfully!');
  } catch (error: any) {
    console.log('====== MESSAGE SETTINGS SAGA: API FAILURE ======');
    console.log('Error Details:', error?.response?.data || error?.message || error);
    
    let errorMessage = 'Failed to update message settings';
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

    yield put(updateSettingsFailure(errorMessage));
  }
}

export function* settingsSaga() {
  yield takeLatest(updateSettingsRequest.type, handleUpdateSettings);
  yield takeLatest(updateMessageSettingsRequest.type, handleUpdateMessageSettings);
}
