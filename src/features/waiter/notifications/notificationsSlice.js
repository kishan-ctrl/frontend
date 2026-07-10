import { createSlice } from '@reduxjs/toolkit';

const notificationsSlice = createSlice({
  name: 'waiterNotifications',
  initialState: {
    items: [],
  },
  reducers: {
    addNotification: (state, action) => {
      // Add notification to the beginning of the list
      const notification = {
        id: `notif_${Date.now()}_${Math.random()}`,
        timestamp: Date.now(),
        ...action.payload,
      };
      state.items.unshift(notification);
      // Keep only last 50 notifications
      if (state.items.length > 50) {
        state.items.pop();
      }
    },
    
    markAsRead: (state, action) => {
      const notification = state.items.find((n) => n.id === action.payload);
      if (notification) {
        notification.isRead = true;
      }
    },
    
    clearNotifications: (state) => {
      state.items = [];
    },
    
    removeNotification: (state, action) => {
      state.items = state.items.filter((n) => n.id !== action.payload);
    },
  },
});

export const {
  addNotification,
  markAsRead,
  clearNotifications,
  removeNotification,
} = notificationsSlice.actions;

export const selectNotifications = (state) =>
  state.waiterNotifications?.items || [];

export const selectUnreadCount = (state) =>
  (state.waiterNotifications?.items || []).filter((n) => !n.isRead).length;

export default notificationsSlice.reducer;
