import { initDB } from '../db';

const POS_STORE     = 'offline_orders';
const PAYMENT_STORE = 'offline_payments';

// ── Save order to offline queue ───────────────────────
export const queueOfflineOrder = async (order) => {
  const db = await initDB();
  const record = {
    ...order,
    offlineId:  order.offlineId || `off_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    queuedAt:   new Date().toISOString(),
    syncStatus: 'pending',
    retries:    0,
  };
  await db.put(POS_STORE, record);
  return record.offlineId;
};

// ── Save payment to offline queue ─────────────────────
export const queueOfflinePayment = async (payment) => {
  const db = await initDB();
  const record = {
    ...payment,
    offlineId:  `pay_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    queuedAt:   new Date().toISOString(),
    syncStatus: 'pending',
    retries:    0,
  };
  await db.put(PAYMENT_STORE, record);
  return record.offlineId;
};

// ── Get all pending offline orders ────────────────────
export const getPendingOrders = async () => {
  const db = await initDB();
  const all = await db.getAll(POS_STORE);
  return all.filter((o) => o.syncStatus === 'pending' || o.syncStatus === 'failed');
};

// ── Get all pending offline payments ─────────────────
export const getPendingPayments = async () => {
  const db = await initDB();
  const all = await db.getAll(PAYMENT_STORE);
  return all.filter((p) => p.syncStatus === 'pending' || p.syncStatus === 'failed');
};

// ── Mark as synced ────────────────────────────────────
export const markOrderSynced = async (offlineId, serverId) => {
  const db    = await initDB();
  const order = await db.get(POS_STORE, offlineId);
  if (!order) return;
  await db.put(POS_STORE, { ...order, syncStatus: 'synced', serverId });
};

// ── Mark as failed ────────────────────────────────────
export const markOrderFailed = async (offlineId, error) => {
  const db    = await initDB();
  const order = await db.get(POS_STORE, offlineId);
  if (!order) return;
  await db.put(POS_STORE, {
    ...order,
    syncStatus:  'failed',
    lastError:   error,
    retries:     (order.retries || 0) + 1,
    lastRetryAt: new Date().toISOString(),
  });
};

// ── Remove synced orders older than 24h ───────────────
export const cleanSyncedOrders = async () => {
  const db  = await initDB();
  const all = await db.getAll(POS_STORE);
  const cutoff = Date.now() - 24 * 60 * 60 * 1000;
  for (const o of all) {
    if (o.syncStatus === 'synced' && new Date(o.queuedAt).getTime() < cutoff) {
      await db.delete(POS_STORE, o.offlineId);
    }
  }
};