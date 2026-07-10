import { createSlice } from '@reduxjs/toolkit';

const stored = (() => {
  try { return JSON.parse(localStorage.getItem('auth_user')); } catch { return null; }
})();

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user:        stored?.user        || null,
    accessToken: stored?.accessToken || null,
    isAuth:      !!stored?.user,
  },
  reducers: {
    setCredentials: (state, { payload }) => {
      state.accessToken = payload.accessToken;
      if (payload.user) state.user = payload.user;
      state.isAuth = true;
      localStorage.setItem('auth_user', JSON.stringify({
        user: state.user, accessToken: state.accessToken
      }));
    },
    logout: (state) => {
      state.user        = null;
      state.accessToken = null;
      state.isAuth      = false;
      localStorage.removeItem('auth_user');
    },
  },
});

export const { setCredentials, logout } = authSlice.actions;

export const selectCurrentUser  = (state) => state.auth.user;
export const selectIsAuth       = (state) => state.auth.isAuth;
export const selectAccessToken  = (state) => state.auth.accessToken;
export const selectUserRole     = (state) => state.auth.user?.role?.roleType;

export default authSlice.reducer;