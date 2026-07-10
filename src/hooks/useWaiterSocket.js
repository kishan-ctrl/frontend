import { useEffect, useCallback } from 'react';
import { useDispatch }             from 'react-redux';
import { getSocket }               from '../services/socketClient';
import { apiSlice }                from '../services/apiSlice';
import { addNotification }         from '../features/waiter/notifications/notificationsSlice';
import toast                       from 'react-hot-toast';

export const useWaiterSocket = (branchId) => {
  const dispatch = useDispatch();
  const socket   = getSocket();

  const invalidateTables = useCallback(() => {
    dispatch(apiSlice.util.invalidateTags(['Table']));
  }, [dispatch]);

  const invalidateOrders = useCallback(() => {
    dispatch(apiSlice.util.invalidateTags(['Order', 'Session']));
  }, [dispatch]);

  useEffect(() => {
    if (!socket) return;

    // Join branch + waiter-specific rooms
    if (branchId) {
      socket.emit('waiter:join_branch', { branchId });
      socket.emit('join_branch', { branchId });
    }

    // ── ORDER_READY: from kitchen (both dine-in and takeaway) ──
    const handleOrderReady = (data) => {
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
    };

    // ── TAKEAWAY_PAID: cashier processed payment ──
    const handleTakeawayPaid = (data) => {
      dispatch(addNotification({
        type:      'PAYMENT_COMPLETED',
        title:     'Takeaway Order Paid',
        message:   data.message || `Takeaway ${data.referenceNo} is paid — ready for pickup`,
        data,
        createdAt: new Date().toISOString(),
        isRead:    false,
      }));

      toast(data.message || `Takeaway order paid — prepare for handover`, {
        icon:     '💳',
        duration: 5000,
        style:    {
          background: '#1f2235',
          color:      '#fff',
          border:     '1px solid #74b9ff',
        },
      });

      invalidateOrders();
    };

    // ── Register all events ───────────────────────
    socket.on('ORDER_READY',        handleOrderReady);
    socket.on('TAKEAWAY_PAID',      handleTakeawayPaid);
    socket.on('TABLE_ASSIGNED',     invalidateTables);
    socket.on('TABLE_AVAILABLE',    invalidateTables);
    socket.on('table:updated',      invalidateTables);
    socket.on('ORDER_CREATED',      invalidateOrders);
    socket.on('ORDER_UPDATED',      invalidateOrders);
    socket.on('ORDER_SERVED',       invalidateOrders);
    socket.on('order:new',          invalidateOrders);
    socket.on('order:updated',      invalidateOrders);

    socket.on('PAYMENT_COMPLETED', (data) => {
      invalidateTables();
      invalidateOrders();
      if (data.type === 'take_away' || data.type === 'pickup') {
        handleTakeawayPaid(data);
      } else {
        toast(`Payment complete — ${data.table?.name || 'Table'} is now available`, {
          icon:     '💳',
          duration: 4000,
          style:    { background: '#1f2235', color: '#fff' },
        });
      }
    });

    return () => {
      socket.off('ORDER_READY',       handleOrderReady);
      socket.off('TAKEAWAY_PAID',     handleTakeawayPaid);
      socket.off('TABLE_ASSIGNED',    invalidateTables);
      socket.off('TABLE_AVAILABLE',   invalidateTables);
      socket.off('table:updated',     invalidateTables);
      socket.off('ORDER_CREATED',     invalidateOrders);
      socket.off('ORDER_UPDATED',     invalidateOrders);
      socket.off('ORDER_SERVED',      invalidateOrders);
      socket.off('order:new',         invalidateOrders);
      socket.off('order:updated',     invalidateOrders);
      socket.off('PAYMENT_COMPLETED');
    };
  }, [socket, branchId, dispatch, invalidateTables, invalidateOrders]);

  return socket;
};