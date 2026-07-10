import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { getSocket }               from '../services/socketClient';
import { apiSlice }                from '../services/apiSlice';
import { selectCurrentUser }       from '../features/auth/authSlice';
import { addNotification }         from '../features/waiter/notifications/notificationsSlice';
import toast                       from 'react-hot-toast';

export const useTableSocket = () => {
  const dispatch = useDispatch();
  const user = useSelector(selectCurrentUser);
  const branchId = user?.branch?._id || user?.branch;

  const invalidateTables = useCallback(() => {
    dispatch(apiSlice.util.invalidateTags(['Table']));
  }, [dispatch]);

  const invalidateOrders = useCallback(() => {
    dispatch(apiSlice.util.invalidateTags(['Order', 'Table']));
  }, [dispatch]);

  // ── Handle ORDER_READY notification from kitchen ──
  const handleOrderReady = useCallback((data) => {
    const isDineIn   = data.tableName;
    const isTakeaway = !data.tableName || data.type === 'take_away';
    const message    = data.message || (
      isDineIn
        ? `Table ${data.tableName} — order is ready`
        : `Takeaway #${data.referenceNo?.split('-').pop() || ''} — ready for pickup`
    );

    dispatch(addNotification({
      type:      'ORDER_READY',
      title:     isDineIn ? 'Table Order Ready' : 'Takeaway Ready',
      message,
      data,
      createdAt: new Date().toISOString(),
      isRead:    false,
    }));

    toast(message, {
      icon:     isDineIn ? '✅' : '🛍️',
      duration: 6000,
      style:    {
        background: '#1f2235',
        color:      '#fff',
        border:     '1px solid #2ed573',
      },
    });

    invalidateOrders();
  }, [dispatch, invalidateOrders]);

  // ── Handle TAKEAWAY_PAID notification from cashier ──
  const handleTakeawayPaid = useCallback((data) => {
    dispatch(addNotification({
      type:      'PAYMENT_COMPLETED',
      title:     'Takeaway Order Paid',
      message:   data.message || `Takeaway ${data.referenceNo} is paid — ready for pickup`,
      data,
      createdAt: new Date().toISOString(),
      isRead:    false,
    }));

    toast(data.message || 'Takeaway order paid — prepare for handover', {
      icon:     '💳',
      duration: 5000,
      style:    {
        background: '#1f2235',
        color:      '#fff',
        border:     '1px solid #74b9ff',
      },
    });

    invalidateOrders();
  }, [dispatch, invalidateOrders]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket) return;

    // Join branch and waiter-specific rooms
    if (branchId) {
      socket.emit('join_branch', { branchId });
      socket.emit('waiter:join_branch', { branchId });
    }

    socket.on('table:updated',        invalidateTables);
    socket.on('table:layout_updated', invalidateTables);
    socket.on('order:updated',        invalidateOrders);
    socket.on('kitchen:item_updated', invalidateOrders);
    socket.on('ORDER_READY',          handleOrderReady);
    socket.on('TAKEAWAY_PAID',        handleTakeawayPaid);

    return () => {
      socket.off('table:updated',        invalidateTables);
      socket.off('table:layout_updated', invalidateTables);
      socket.off('order:updated',        invalidateOrders);
      socket.off('kitchen:item_updated', invalidateOrders);
      socket.off('ORDER_READY',          handleOrderReady);
      socket.off('TAKEAWAY_PAID',        handleTakeawayPaid);
    };
  }, [invalidateTables, invalidateOrders, handleOrderReady, handleTakeawayPaid, branchId]);
};