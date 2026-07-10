import { useState }              from 'react';
import { useGetKitchenOrdersQuery } from '../../features/kitchen/kitchenApi';
import { useKitchenSocket }      from '../../hooks/useKitchenSocket';
import KitchenHeader             from '../../components/kitchen/KitchenHeader';
import KitchenOrderCard          from '../../components/kitchen/KitchenOrderCard';
import KitchenStats              from '../../components/kitchen/KitchenStats';
import { ChefHat }               from 'lucide-react';
import { useKitchenAlert } from '../../hooks/useKitchenAlert';

const TYPE_FILTERS = [
  { key: '',          label: 'All' },
  { key: 'dine_in',   label: 'Dine In' },
  { key: 'take_away', label: 'Take Away' },
  { key: 'pickup',    label: 'Pickup' },
];

const STATUS_COLS = [
  { key: 'new',       label: 'New Orders',  color: 'border-t-yellow-400', statuses: ['pending', 'confirmed'] },
  { key: 'preparing', label: 'Preparing',   color: 'border-t-blue-500',   statuses: ['preparing'] },
  { key: 'ready',     label: 'Ready',       color: 'border-t-green-500',  statuses: ['ready'] },
];

const KitchenPage = () => {
  const [typeFilter,  setTypeFilter]  = useState('');
  const [searchRef,   setSearchRef]   = useState('');
  const [viewMode,    setViewMode]    = useState('kanban'); // kanban | list

  // Register Socket.IO listeners — auto-refreshes query on any kitchen event
  useKitchenSocket();
  useKitchenAlert();

  // Change this line in KitchenPage:
const { data, isLoading, isFetching } = useGetKitchenOrdersQuery(
  { type: typeFilter || undefined },
  {
    pollingInterval:         15000,   // ← reduce from 30s to 15s
    refetchOnMountOrArgChange: true,  // ← ADD THIS: always fresh on mount
    refetchOnFocus:          true,    // ← ADD THIS: refresh when tab focused
  }
);

  const allOrders = (data?.data?.orders || []).filter((o) =>
    !searchRef || o.referenceNo?.toLowerCase().includes(searchRef.toLowerCase())
  );

  const byStatus = (statuses) => allOrders.filter((o) => statuses.includes(o.status));

  return (
    <div className="flex flex-col h-screen bg-gray-950 text-white overflow-hidden -m-6">
      <KitchenHeader
        typeFilter={typeFilter}
        onTypeFilter={setTypeFilter}
        typeFilters={TYPE_FILTERS}
        searchRef={searchRef}
        onSearch={setSearchRef}
        viewMode={viewMode}
        onViewMode={setViewMode}
        isFetching={isFetching}
        totalOrders={allOrders.length}
      />

      <KitchenStats orders={allOrders} />

      {isLoading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-gray-500">
            <ChefHat size={48} strokeWidth={1} className="animate-pulse" />
            <p className="text-sm">Loading kitchen orders...</p>
          </div>
        </div>
      ) : allOrders.length === 0 ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="flex flex-col items-center gap-3 text-gray-600">
            <ChefHat size={56} strokeWidth={1} />
            <p className="text-lg font-medium">Kitchen is clear</p>
            <p className="text-sm">No active orders right now</p>
          </div>
        </div>
      ) : viewMode === 'kanban' ? (
        /* ── Kanban View ───────────────────────────── */
        <div className="flex-1 grid grid-cols-3 gap-0 overflow-hidden">
          {STATUS_COLS.map(({ key, label, color, statuses }) => (
            <KitchenColumn
              key={key}
              label={label}
              colorClass={color}
              orders={byStatus(statuses)}
            />
          ))}
        </div>
      ) : (
        /* ── List View ─────────────────────────────── */
        <div className="flex-1 overflow-y-auto p-4 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {allOrders.map((order) => (
            <KitchenOrderCard key={order._id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
};

const KitchenColumn = ({ label, colorClass, orders }) => (
  <div className={`flex flex-col border-r border-gray-800 border-t-4 ${colorClass}`}>
    <div className="px-4 py-3 border-b border-gray-800 flex items-center justify-between bg-gray-900 shrink-0">
      <span className="font-semibold text-sm text-gray-200">{label}</span>
      <span className="bg-gray-700 text-gray-300 text-xs font-bold px-2.5 py-0.5 rounded-full">
        {orders.length}
      </span>
    </div>
    <div className="flex-1 overflow-y-auto p-3 space-y-3 scrollbar-hide">
      {orders.length === 0 ? (
        <div className="text-center text-gray-700 text-xs mt-8">No orders</div>
      ) : (
        orders.map((order) => (
          <KitchenOrderCard key={order._id} order={order} compact />
        ))
      )}
    </div>
  </div>
);

export default KitchenPage;
