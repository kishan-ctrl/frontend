import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    sidebarOpen: true,
    darkMode:    localStorage.getItem('darkMode') === 'true',
    activeModal: null,
    modalData:   null,
  },
  reducers: {
    toggleSidebar:  (state)           => { state.sidebarOpen = !state.sidebarOpen; },
    setSidebar:     (state, { payload }) => { state.sidebarOpen = payload; },
    toggleDarkMode: (state)           => {
      state.darkMode = !state.darkMode;
      localStorage.setItem('darkMode', state.darkMode);
      document.documentElement.classList.toggle('dark', state.darkMode);
    },
    openModal:  (state, { payload }) => {
      state.activeModal = payload.modal;
      state.modalData   = payload.data || null;
    },
    closeModal: (state) => {
      state.activeModal = null;
      state.modalData   = null;
    },
  },
});

export const { toggleSidebar, setSidebar, toggleDarkMode, openModal, closeModal } = uiSlice.actions;
export default uiSlice.reducer;