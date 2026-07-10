import { createSlice } from '@reduxjs/toolkit';

const stored = (() => {
  try { return JSON.parse(localStorage.getItem('pos_session')); } catch { return null; }
})();

const sessionSlice = createSlice({
  name: 'posSession',
  initialState: {
    activeSession: stored || null,
    register:      stored?.register || null,
    isOpen:        !!stored,
    openedAt:      stored?.openedAt || null,
  },
  reducers: {
    setActiveSession: (state, { payload }) => {
      state.activeSession = payload;
      state.register      = payload?.register;
      state.isOpen        = !!payload;
      state.openedAt      = payload?.openedAt || null;
      if (payload) {
        localStorage.setItem('pos_session', JSON.stringify(payload));
      } else {
        localStorage.removeItem('pos_session');
      }
    },
    clearSession: (state) => {
      state.activeSession = null;
      state.register      = null;
      state.isOpen        = false;
      state.openedAt      = null;
      localStorage.removeItem('pos_session');
    },
  },
});

export const { setActiveSession, clearSession } = sessionSlice.actions;

export const selectActiveSession = (s) => s.posSession.activeSession;
export const selectIsSessionOpen = (s) => s.posSession.isOpen;
export const selectRegister      = (s) => s.posSession.register;
export const selectSessionOpenedAt = (s) => s.posSession.openedAt;

export default sessionSlice.reducer;