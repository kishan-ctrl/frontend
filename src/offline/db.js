import { openDB } from 'idb';

const DB_NAME    = 'restaurant_pos';
const DB_VERSION = 2;

export const initDB = () =>
  openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      // Offline order queue
      if (!db.objectStoreNames.contains('offline_orders')) {
        const store = db.createObjectStore('offline_orders', { keyPath: 'offlineId' });
        store.createIndex('queuedAt', 'queuedAt');
      }
      // Cached menu items for offline POS
      if (!db.objectStoreNames.contains('menu_items')) {
        const store = db.createObjectStore('menu_items', { keyPath: '_id' });
        store.createIndex('branch', 'branch');
        store.createIndex('category', 'category');
      }
      // Cached categories
      if (!db.objectStoreNames.contains('categories')) {
        db.createObjectStore('categories', { keyPath: '_id' });
      }
      // Cached tables
      if (!db.objectStoreNames.contains('tables')) {
        const store = db.createObjectStore('tables', { keyPath: '_id' });
        store.createIndex('branch', 'branch');
      }
      // Offline payments queue
      if (!db.objectStoreNames.contains('offline_payments')) {
        db.createObjectStore('offline_payments', { keyPath: 'offlineId' });
      }
      // App settings / session cache
      if (!db.objectStoreNames.contains('app_cache')) {
        db.createObjectStore('app_cache', { keyPath: 'key' });
      }
      // Menus offline cache
      if (!db.objectStoreNames.contains('menus')) {
        const store = db.createObjectStore('menus', { keyPath: '_id' });
        store.createIndex('branch', 'branch');
        store.createIndex('isActive', 'isActive');
      }
      // Menu categories cache
      if (!db.objectStoreNames.contains('menu_categories')) {
        const store = db.createObjectStore('menu_categories', { keyPath: '_id' });
        store.createIndex('menu', 'menu');
        store.createIndex('parent', 'parent');
      }
      // Products cache
      if (!db.objectStoreNames.contains('products')) {
        const store = db.createObjectStore('products', { keyPath: '_id' });
        store.createIndex('menu', 'menu');
        store.createIndex('category', 'category');
        store.createIndex('branch', 'branch');
      }
      // Options cache
      if (!db.objectStoreNames.contains('menu_options')) {
        db.createObjectStore('menu_options', { keyPath: '_id' });
      }
    },
  });

// ── Helpers ─────────────────────────────────────────────────

const asRecords = (records) =>
  (Array.isArray(records) ? records : []).filter((record) => record?._id);

const refId = (value) => {
  if (!value) return value;
  if (typeof value === 'object') return value._id || value.id || null;
  return value;
};

const normalizeMenuRecord = (menu) => ({
  ...menu,
  branch: refId(menu.branch),
});

const normalizeCategoryRecord = (category) => ({
  ...category,
  branch: refId(category.branch),
  menu:   refId(category.menu),
  parent: refId(category.parent),
});

const normalizeProductRecord = (product) => ({
  ...product,
  branch:   refId(product.branch),
  category: refId(product.category),
  menu:     refId(product.menu),
});

const cacheRecords = async (storeName, records, normalize = (record) => record) => {
  const items = asRecords(records).map(normalize);
  if (!items.length) return;

  const db = await initDB();
  const tx = db.transaction(storeName, 'readwrite');
  await Promise.all(items.map((item) => tx.store.put(item)));
  await tx.done;
};

const getCachedRecords = async (storeName, indexName, key) => {
  const db = await initDB();
  if (key === undefined || key === null || key === '') return db.getAll(storeName);
  return db.getAllFromIndex(storeName, indexName, key);
};

export const saveOfflineOrder = async (order) => {
  const db = await initDB();
  return db.put('offline_orders', order);
};

export const getOfflineOrders = async () => {
  const db = await initDB();
  return db.getAllFromIndex('offline_orders', 'queuedAt');
};

export const removeOfflineOrder = async (offlineId) => {
  const db = await initDB();
  return db.delete('offline_orders', offlineId);
};

export const cacheMenuItems = async (items) => {
  await cacheRecords('menu_items', items, normalizeProductRecord);
};

export const getCachedMenuItems = async (branchId) => {
  return getCachedRecords('menu_items', 'branch', branchId);
};

export const cacheCategories = async (cats) => {
  await cacheRecords('categories', cats, normalizeCategoryRecord);
};

export const getCachedCategories = async () => {
  const db = await initDB();
  return db.getAll('categories');
};

export const cacheMenus = async (menus) => {
  await cacheRecords('menus', menus, normalizeMenuRecord);
};

export const getCachedMenus = async (branchId) => {
  return getCachedRecords('menus', 'branch', branchId);
};

export const cacheMenuCategories = async (cats) => {
  await cacheRecords('menu_categories', cats, normalizeCategoryRecord);
};

export const getCachedMenuCategories = async (menuId) => {
  return getCachedRecords('menu_categories', 'menu', menuId);
};

export const cacheProducts = async (products) => {
  await cacheRecords('products', products, normalizeProductRecord);
};

export const getCachedProducts = async (branchId) => {
  return getCachedRecords('products', 'branch', branchId);
};

export const cacheAppValue = async (key, value) => {
  const db = await initDB();
  return db.put('app_cache', { key, value, cachedAt: new Date().toISOString() });
};

export const getAppValue = async (key) => {
  const db = await initDB();
  const rec = await db.get('app_cache', key);
  return rec?.value ?? null;
};
