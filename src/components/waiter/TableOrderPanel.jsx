import { useState }                   from 'react';
import { X, Plus, Send, CheckCircle,
         MoreHorizontal, Clock }       from 'lucide-react';
import { clsx }                       from 'clsx';
import {
  useGetTableOrderQuery,
  useUpdateTableStatusMutation,
} from '../../features/seating/tableApi';
import { useGetCategoriesQuery, useGetMenuItemsQuery } from '../../features/menu/menuApi';
import { useCreateOrderMutation }     from '../../features/orders/ordersApi';
import { useOrderTimer, formatElapsed } from '../../hooks/useOrderTimer';
import { useAuth }                    from '../../hooks/useAuth';
import toast                          from 'react-hot-toast';

// const STATUSES = ['available','occupied','reserved','cleaning'];

const TableOrderPanel = ({ table, onClose, onTableUpdated }) => {
  const { user }    = useAuth();
  const [tab, setTab] = useState(table.status === 'occupied' ? 'order' : 'new');

  const { data: orderData, isLoading: orderLoading } = useGetTableOrderQuery(table._id, {
    skip: table.status !== 'occupied',
    pollingInterval: 15000,
  });

  const [updateStatus] = useUpdateTableStatusMutation();

  const order = orderData?.data?.order;

  const handleStatusChange = async (status) => {
    try {
      await updateStatus({ id: table._id, status }).unwrap();
      toast.success(`Table marked as ${status}`);
      onTableUpdated();
      if (status !== 'occupied') onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update status');
    }
  };

  return (
    <div className="w-96 flex flex-col bg-slate-800 border-l border-slate-700 shrink-0 animate-slide-up overflow-hidden">
      {/* Panel Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700 shrink-0">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-white text-base">{table.name}</h2>
            <StatusDot status={table.status} />
          </div>
          <p className="text-xs text-slate-400 mt-0.5">Capacity: {table.capacity} · {table.shape}</p>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-700 text-slate-400">
          <X size={16} />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-700 shrink-0">
        {table.status === 'occupied' && (
          <TabBtn active={tab === 'order'} onClick={() => setTab('order')}>Current Order</TabBtn>
        )}
        <TabBtn active={tab === 'new'}   onClick={() => setTab('new')}>Take New Order</TabBtn>
        <TabBtn active={tab === 'status'}onClick={() => setTab('status')}>Status</TabBtn>
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto scrollbar-hide">
        {tab === 'order'  && <CurrentOrderTab order={order} loading={orderLoading} table={table} />}
        {tab === 'new'    && <NewOrderTab    table={table} onClose={onClose} onTableUpdated={onTableUpdated} user={user} />}
        {tab === 'status' && <StatusTab      table={table} onStatusChange={handleStatusChange} />}
      </div>
    </div>
  );
};

/* ── Tab: Current Order ──────────────────────────── */
const CurrentOrderTab = ({ order, loading, table }) => {
  if (loading) return <div className="p-4 space-y-3">{[...Array(4)].map((_, i) => <div key={i} className="skeleton h-10 bg-slate-700 rounded-lg" />)}</div>;
  if (!order)  return <div className="p-6 text-center text-slate-500 text-sm">No active order found</div>;

  return (
    <div className="p-4 space-y-4">
      {/* Order meta */}
      <div className="bg-slate-700/50 rounded-xl p-3 space-y-1.5">
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Reference</span>
          <span className="font-mono text-white font-medium">{order.referenceNo}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Status</span>
          <OrderStatusBadge status={order.status} />
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Total</span>
          <span className="text-white font-semibold">RS {order.total?.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-slate-400">Time</span>
          <LiveTimer createdAt={order.createdAt} />
        </div>
      </div>

      {/* Items */}
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Items</p>
        <div className="space-y-2">
          {order.items?.map((item) => (
            <div key={item._id} className="flex items-center justify-between bg-slate-700/40 rounded-lg px-3 py-2">
              <div className="flex-1 min-w-0">
                <p className="text-sm text-white font-medium truncate">
                  <span className="text-orange-400 font-bold mr-1">×{item.quantity}</span>
                  {item.name}
                </p>
                {item.notes && <p className="text-xs text-yellow-400/70 mt-0.5">↳ {item.notes}</p>}
              </div>
              <div className="flex items-center gap-2 ml-3">
                <ItemStatusBadge status={item.status} />
                <span className="text-xs text-slate-400">RS {item.total?.toFixed(2)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Kitchen notes */}
      {order.kitchenNotes && (
        <div className="bg-yellow-900/20 border border-yellow-600/30 rounded-xl p-3">
          <p className="text-xs text-yellow-300 font-medium mb-1">Kitchen Notes</p>
          <p className="text-xs text-yellow-200/70">{order.kitchenNotes}</p>
        </div>
      )}

      {/* Ready banner */}
      {order.status === 'ready' && (
        <div className="bg-green-500/20 border border-green-500/40 rounded-xl p-3 text-center">
          <CheckCircle className="mx-auto text-green-400 mb-1" size={20} />
          <p className="text-green-300 font-semibold text-sm">Order Ready to Serve!</p>
        </div>
      )}
    </div>
  );
};

/* ── Tab: New Order ──────────────────────────────── */
const NewOrderTab = ({ table, onClose, onTableUpdated, user }) => {
  const [cart,         setCart]         = useState([]);
  const [categoryId,   setCategoryId]   = useState(null);
  const [search,       setSearch]       = useState('');
  const [kitchenNote,  setKitchenNote]  = useState('');
  const [sending,      setSending]      = useState(false);

  const { data: catData  } = useGetCategoriesQuery({});
  const { data: menuData } = useGetMenuItemsQuery({
    category: categoryId || undefined,
    search:   search     || undefined,
    active:   true,
  });

  const [createOrder] = useCreateOrderMutation();

  const categories = catData?.data?.categories  || [];
  const items      = menuData?.data             || [];

  const addItem = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === item._id);
      if (existing) return prev.map((c) => c.menuItemId === item._id
        ? { ...c, quantity: c.quantity + 1, total: (c.quantity + 1) * c.price }
        : c
      );
      return [...prev, { menuItemId: item._id, name: item.name, price: item.price, quantity: 1, total: item.price }];
    });
  };

  const removeItem = (menuItemId) => setCart((prev) => prev.filter((c) => c.menuItemId !== menuItemId));

  const updateQty = (menuItemId, qty) => {
    if (qty <= 0) return removeItem(menuItemId);
    setCart((prev) => prev.map((c) => c.menuItemId === menuItemId
      ? { ...c, quantity: qty, total: qty * c.price }
      : c
    ));
  };

  const subtotal = cart.reduce((a, c) => a + c.total, 0);
  const tax      = subtotal * 0.15;
  const total    = subtotal + tax;

  const handleSend = async () => {
    if (!cart.length) return toast.error('Add items first');
    setSending(true);
    try {
      await createOrder({
        type:         'dine_in',
        table:        table._id,
        waiter:       user?._id,
        kitchenNotes: kitchenNote,
        status:       'confirmed',
        items: cart.map((c) => ({
          menuItem: c.menuItemId,
          quantity: c.quantity,
        })),
      }).unwrap();

      toast.success('Order sent to kitchen!');
      setCart([]);
      setKitchenNote('');
      onTableUpdated();
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to send order');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Search */}
      <div className="p-3 border-b border-slate-700 shrink-0">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search menu..."
          className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      {/* Categories */}
      <div className="flex gap-1.5 px-3 py-2 border-b border-slate-700 overflow-x-auto scrollbar-hide shrink-0">
        <CatBtn active={!categoryId} onClick={() => setCategoryId(null)}>All</CatBtn>
        {categories.map((c) => (
          <CatBtn key={c._id} active={categoryId === c._id} onClick={() => setCategoryId(c._id)}>
            {c.name}
          </CatBtn>
        ))}
      </div>

      {/* Menu Items */}
      <div className="flex-1 overflow-y-auto p-3 scrollbar-hide">
        <div className="grid grid-cols-2 gap-2">
          {items.map((item) => {
            const inCart = cart.find((c) => c.menuItemId === item._id);
            return (
              <button
                key={item._id}
                onClick={() => addItem(item)}
                className={clsx(
                  'relative text-left rounded-xl p-2.5 border transition-all',
                  inCart
                    ? 'bg-emerald-900/30 border-emerald-500/50'
                    : 'bg-slate-700/50 border-slate-600/50 hover:border-slate-500'
                )}
              >
                {inCart && (
                  <span className="absolute top-1.5 right-1.5 w-5 h-5 bg-emerald-500 rounded-full text-white text-xs font-bold flex items-center justify-center">
                    {inCart.quantity}
                  </span>
                )}
                <p className="text-xs font-medium text-slate-200 line-clamp-2 pr-4">{item.name}</p>
                <p className="text-xs text-emerald-400 font-semibold mt-1">RS {item.price.toFixed(2)}</p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cart Summary */}
      {cart.length > 0 && (
        <div className="border-t border-slate-700 bg-slate-900/50 p-3 space-y-2 shrink-0">
          <div className="max-h-28 overflow-y-auto space-y-1.5 scrollbar-hide">
            {cart.map((c) => (
              <div key={c.menuItemId} className="flex items-center justify-between">
                <span className="text-xs text-slate-300 flex-1 truncate">{c.name}</span>
                <div className="flex items-center gap-1.5 ml-2">
                  <button onClick={() => updateQty(c.menuItemId, c.quantity - 1)} className="w-5 h-5 rounded bg-slate-700 text-slate-300 text-xs flex items-center justify-center hover:bg-slate-600">−</button>
                  <span className="text-xs text-white w-4 text-center">{c.quantity}</span>
                  <button onClick={() => updateQty(c.menuItemId, c.quantity + 1)} className="w-5 h-5 rounded bg-slate-700 text-slate-300 text-xs flex items-center justify-center hover:bg-slate-600">+</button>
                </div>
                <span className="text-xs text-slate-400 ml-2 w-16 text-right">RS {c.total.toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Kitchen note */}
          <input
            type="text"
            value={kitchenNote}
            onChange={(e) => setKitchenNote(e.target.value)}
            placeholder="Kitchen note (allergy, spice, etc)..."
            className="w-full bg-slate-700 border border-slate-600 rounded-lg px-3 py-1.5 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-yellow-500"
          />

          <div className="flex justify-between text-xs text-slate-400">
            <span>Subtotal</span><span>RS {subtotal.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-xs text-slate-400">
            <span>VAT 15%</span><span>RS {tax.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm font-bold text-white border-t border-slate-700 pt-1.5">
            <span>Total</span><span>RS {total.toFixed(2)}</span>
          </div>

          <button
            onClick={handleSend}
            disabled={sending}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-sm font-semibold transition-colors disabled:opacity-60"
          >
            <Send size={14} />
            {sending ? 'Sending...' : 'Send to Kitchen'}
          </button>
        </div>
      )}
    </div>
  );
};

/* ── Tab: Status ─────────────────────────────────── */
const StatusTab = ({ table, onStatusChange }) => (
  <div className="p-4 space-y-3">
    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Change Table Status</p>
    {STATUSES.map((s) => (
      <button
        key={s}
        onClick={() => onStatusChange(s)}
        disabled={table.status === s}
        className={clsx(
          'w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-sm font-medium transition-all',
          table.status === s
            ? 'border-white/20 bg-white/10 text-white cursor-default'
            : 'border-slate-600 bg-slate-700/50 text-slate-300 hover:bg-slate-700 hover:border-slate-500'
        )}
      >
        <StatusDot status={s} />
        <span className="capitalize flex-1 text-left">{s}</span>
        {table.status === s && <span className="text-xs text-slate-500">Current</span>}
      </button>
    ))}
  </div>
);

/* ── Small Helpers ───────────────────────────────── */
const TabBtn = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={clsx(
      'flex-1 py-2.5 text-xs font-medium border-b-2 transition-colors',
      active
        ? 'border-emerald-500 text-emerald-400'
        : 'border-transparent text-slate-500 hover:text-slate-300'
    )}
  >
    {children}
  </button>
);

const CatBtn = ({ active, onClick, children }) => (
  <button
    onClick={onClick}
    className={clsx(
      'px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap transition-colors shrink-0',
      active
        ? 'bg-emerald-600 text-white'
        : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-slate-200'
    )}
  >
    {children}
  </button>
);

const StatusDot = ({ status }) => {
  const colors = {
    available: 'bg-emerald-500',
    occupied:  'bg-red-500',
    reserved:  'bg-purple-500',
    cleaning:  'bg-amber-500',
  };
  return <span className={clsx('w-2.5 h-2.5 rounded-full shrink-0', colors[status] || 'bg-gray-500')} />;
};

const OrderStatusBadge = ({ status }) => {
  const styles = {
    pending:   'bg-yellow-900/50 text-yellow-300',
    confirmed: 'bg-blue-900/50   text-blue-300',
    preparing: 'bg-blue-900/50   text-blue-300',
    ready:     'bg-green-900/50  text-green-300',
    completed: 'bg-gray-700      text-gray-400',
    cancelled: 'bg-red-900/50    text-red-300',
  };
  return (
    <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium capitalize', styles[status] || 'bg-gray-700 text-gray-400')}>
      {status}
    </span>
  );
};

const ItemStatusBadge = ({ status }) => {
  const styles = {
    pending:   'text-gray-500',
    preparing: 'text-blue-400',
    ready:     'text-green-400',
    served:    'text-gray-600',
  };
  const icons = { pending: '○', preparing: '◑', ready: '●', served: '✓' };
  return (
    <span className={clsx('text-xs font-medium', styles[status] || 'text-gray-500')}>
      {icons[status] || '○'}
    </span>
  );
};

const LiveTimer = ({ createdAt }) => {
  const elapsed = useOrderTimer(createdAt);
  return (
    <span className="text-xs font-mono text-slate-300 flex items-center gap-1">
      <Clock size={10} />
      {formatElapsed(elapsed)}
    </span>
  );
};

const STATUSES = ['available','occupied','reserved','cleaning'];

export default TableOrderPanel;