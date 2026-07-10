import { useEffect, useCallback } from 'react';
import { useDispatch }             from 'react-redux';
import { getSocket }               from '../services/socketClient';
import { apiSlice }                from '../services/apiSlice';

export const useKitchenSocket = () => {
  const dispatch = useDispatch();

  const invalidate = useCallback(() => {
    dispatch(apiSlice.util.invalidateTags(['Order']));
  }, [dispatch]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // All events that mean "refresh the kitchen queue"
    const events = [
      'kitchen:new_order',
      'ORDER_SENT_TO_KITCHEN',
      'order:new',           // ← waiter sends this
      'order:updated',       // ← waiter + kitchen status changes
      'order:paid',          // ← cashier payment processed (refresh to show paid order)
      'kitchen:item_updated',
    ];

    events.forEach((ev) => socket.on(ev, invalidate));

    return () => {
      events.forEach((ev) => socket.off(ev, invalidate));
    };
  }, [invalidate]);
};