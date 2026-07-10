import { configureStore }       from '@reduxjs/toolkit';
import { setupListeners }        from '@reduxjs/toolkit/query';
import authReducer               from '../features/auth/authSlice';
import uiReducer                 from '../features/ui/uiSlice';
import posReducer                from '../features/pos/posSlice';
import offlineReducer            from '../features/offline/offlineSlice';
import sessionReducer            from '../features/pos-session/sessions/sessionSlice';
import waiterNotificationsReducer from '../features/waiter/notifications/notificationsSlice';
import { apiSlice }              from '../services/apiSlice';

export const store = configureStore({
  reducer: {
    auth:                authReducer,
    ui:                  uiReducer,
    pos:                 posReducer,
    offline:             offlineReducer,
    posSession:          sessionReducer,
    waiterNotifications: waiterNotificationsReducer,
    [apiSlice.reducerPath]: apiSlice.reducer,
  },
  middleware: (getDefault) => getDefault().concat(apiSlice.middleware),
  devTools: process.env.NODE_ENV !== 'production',
});

setupListeners(store.dispatch);
export default store;
