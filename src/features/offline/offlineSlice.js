import { createSlice } from '@reduxjs/toolkit';

const offlineSlice = createSlice({
  name: 'offline',
  initialState: {
    isOnline:      navigator.onLine,
    pendingOrders: [],
    syncStatus:    'idle',   // idle | syncing | error
    lastSynced:    null,
  },
  reducers: {
    setOnline:  (state, { payload }) => { state.isOnline = payload; },
    queueOrder: (state, { payload }) => {
      state.pendingOrders.push({
        ...payload,
        offlineId: `off_${Date.now()}_${Math.random().toString(36).slice(2)}`,
        queuedAt:  new Date().toISOString(),
      });
    },
    removeQueuedOrder: (state, { payload: offlineId }) => {
      state.pendingOrders = state.pendingOrders.filter(o => o.offlineId !== offlineId);
    },
    setSyncStatus: (state, { payload }) => { state.syncStatus = payload; },
    setLastSynced: (state, { payload }) => { state.lastSynced = payload; },
  },
});

export const { setOnline, queueOrder, removeQueuedOrder, setSyncStatus, setLastSynced } = offlineSlice.actions;
export default offlineSlice.reducer;