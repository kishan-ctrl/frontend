import {
  getPendingOrders, getPendingPayments,
  markOrderSynced, markOrderFailed,
  cleanSyncedOrders,
} from './posQueue';
import axiosInstance from '../../services/axiosInstance';
import { setSyncStatus, setLastSynced } from '../../features/offline/offlineSlice';

const MAX_RETRIES = 5;

export const syncPOSData = async (dispatch) => {
  dispatch(setSyncStatus('syncing'));

  try {
    // ── Sync offline orders ────────────────────────
    const pendingOrders = await getPendingOrders();

    for (const order of pendingOrders) {
      if ((order.retries || 0) >= MAX_RETRIES) continue;

      try {
        const { data } = await axiosInstance.post('/orders', order);
        await markOrderSynced(order.offlineId, data.data.order._id);
        console.log(`Order synced: ${order.offlineId} → ${data.data.order._id}`);
      } catch (err) {
        await markOrderFailed(order.offlineId, err.message);
        console.error(`Order sync failed: ${order.offlineId}`, err.message);
      }
    }

    // ── Sync offline payments ──────────────────────
    const pendingPayments = await getPendingPayments();

    for (const payment of pendingPayments) {
      if ((payment.retries || 0) >= MAX_RETRIES) continue;
      try {
        await axiosInstance.post('/payments', payment);
        console.log(`Payment synced: ${payment.offlineId}`);
      } catch (err) {
        console.error(`Payment sync failed: ${payment.offlineId}`, err.message);
      }
    }

    // ── Cleanup old synced records ─────────────────
    await cleanSyncedOrders();

    dispatch(setSyncStatus('idle'));
    dispatch(setLastSynced(new Date().toISOString()));
  } catch (err) {
    dispatch(setSyncStatus('error'));
    console.error('POS sync error:', err);
  }
};