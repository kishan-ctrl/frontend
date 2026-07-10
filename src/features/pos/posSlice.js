import { createSlice } from '@reduxjs/toolkit';

const posSlice = createSlice({
  name: 'pos',
  initialState: {
    cart:          [],
    orderType:     'dine_in',   // dine_in | take_away | pickup
    selectedTable: null,
    customer:      null,
    discount:      null,
    appliedVoucher:null,
    notes:         '',
    kitchenNotes:  '',
    holdOrders:    [],
    activeSession: null,
  },
  reducers: {
    addToCart: (state, { payload }) => {
      const existing = state.cart.find(
        (i) => i.menuItemId === payload.menuItemId && i.variant === payload.variant
      );
      if (existing) {
        existing.quantity += payload.quantity || 1;
        existing.total = existing.quantity * existing.price;
      } else {
        state.cart.push({
          ...payload,
          quantity: payload.quantity || 1,
          total:    payload.price * (payload.quantity || 1),
        });
      }
    },
    removeFromCart: (state, { payload }) => {
      state.cart = state.cart.filter((_, i) => i !== payload);
    },
    updateCartQty: (state, { payload: { index, quantity } }) => {
      if (quantity <= 0) {
        state.cart.splice(index, 1);
      } else {
        state.cart[index].quantity = quantity;
        state.cart[index].total   = quantity * state.cart[index].price;
      }
    },
    clearCart: (state) => {
      state.cart          = [];
      state.discount      = null;
      state.appliedVoucher= null;
      state.notes         = '';
      state.kitchenNotes  = '';
      state.selectedTable = null;
      state.customer      = null;
    },
    setOrderType:     (state, { payload }) => { state.orderType     = payload; },
    setSelectedTable: (state, { payload }) => { state.selectedTable = payload; },
    setCustomer:      (state, { payload }) => { state.customer      = payload; },
    setDiscount:      (state, { payload }) => { state.discount      = payload; },
    setVoucher:       (state, { payload }) => { state.appliedVoucher= payload; },
    setNotes:         (state, { payload }) => { state.notes         = payload; },
    setKitchenNotes:  (state, { payload }) => { state.kitchenNotes  = payload; },
    holdOrder: (state, { payload }) => {
      state.holdOrders.push({ ...payload, heldAt: new Date().toISOString() });
    },
    resumeHeldOrder: (state, { payload: index }) => {
      const held = state.holdOrders[index];
      state.cart          = held.cart;
      state.orderType     = held.orderType;
      state.selectedTable = held.selectedTable;
      state.customer      = held.customer;
      state.discount      = held.discount;
      state.holdOrders.splice(index, 1);
    },
    setActiveSession: (state, { payload }) => { state.activeSession = payload; },
  },
});

export const {
  addToCart, removeFromCart, updateCartQty, clearCart,
  setOrderType, setSelectedTable, setCustomer,
  setDiscount, setVoucher, setNotes, setKitchenNotes,
  holdOrder, resumeHeldOrder, setActiveSession,
} = posSlice.actions;

// Selectors
export const selectCart         = (s) => s.pos.cart;
export const selectOrderType    = (s) => s.pos.orderType;
export const selectSelectedTable= (s) => s.pos.selectedTable;
export const selectCustomer     = (s) => s.pos.customer;
export const selectDiscount     = (s) => s.pos.discount;
export const selectVoucher      = (s) => s.pos.appliedVoucher;
export const selectHoldOrders   = (s) => s.pos.holdOrders;
export const selectActiveSession= (s) => s.pos.activeSession;

export const selectCartTotals = (s) => {
  const subtotal     = s.pos.cart.reduce((a, i) => a + i.total, 0);
  const discountAmt  = s.pos.discount
    ? s.pos.discount.type === 'percentage'
      ? subtotal * (s.pos.discount.value / 100)
      : s.pos.discount.value
    : 0;
  const taxable      = subtotal - discountAmt;
  const taxAmount    = taxable * 0.15;
  const total        = taxable + taxAmount;
  return { subtotal, discountAmt, taxAmount, total, itemCount: s.pos.cart.length };
};
export const selectKitchenNotes = (s) => s.pos.kitchenNotes;

export default posSlice.reducer;