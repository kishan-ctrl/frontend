import { getOfflineOrders, removeOfflineOrder } from './db';
import { setSyncStatus, setLastSynced, removeQueuedOrder } from '../features/offline/offlineSlice';
import axios from '../services/axiosInstance';

export const syncOfflineOrders = async (dispatch) => {
  const pending = await getOfflineOrders();
  if (!pending.length) return;

  dispatch(setSyncStatus('syncing'));

  for (const order of pending) {
    try {
      await axios.post('/orders', order);
      await removeOfflineOrder(order.offlineId);
      dispatch(removeQueuedOrder(order.offlineId));
    } catch (err) {
      console.error('Sync failed for order:', order.offlineId, err.message);
    }
  }

  dispatch(setSyncStatus('idle'));
  dispatch(setLastSynced(new Date().toISOString()));
};