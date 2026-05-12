import { combineReducers } from 'redux';
import authReducer from './reducers/authReducer';
import activityReducer from './slices/activitySlice';
import settingsReducer from './slices/settingsSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  activity: activityReducer,
  settings: settingsReducer,
});

export type RootState = ReturnType<typeof rootReducer>;
export default rootReducer;
