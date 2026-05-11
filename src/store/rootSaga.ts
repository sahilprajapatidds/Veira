import { all, fork } from 'redux-saga/effects';
import { authSaga } from './sagas/authSaga';
import { activitySaga } from './sagas/activitySaga';
import { settingsSaga } from './sagas/settingsSaga';

export default function* rootSaga() {
  yield all([
    fork(authSaga),
    fork(activitySaga),
    fork(settingsSaga),
  ]);
}
