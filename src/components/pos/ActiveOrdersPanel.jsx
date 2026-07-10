import { X, Clock, ChefHat, CheckCircle2 } from 'lucide-react';
import { useGetOrdersQuery }               from '../../features/orders/ordersApi';
import { useOrderTimer, formatElapsed }    from '../../hooks/useOrderTimer';
import StatusBadge                         from '../common/StatusBadge';
import { clsx }                            from 'clsx';

const StatusIcon = ({ status }) => {
  if (status === 'preparing') return <ChefHat size={14} className="text-blue-400 animate-bounce" />;
  if (status === 'ready')     return <CheckCircle2 size={14} className="text-green-400" />;
  return <Clock size={14} className="text-yellow-400" />;
};

const OrderRow = ({ order }) => {
  const elapsed = useOrderTimer(order.createdAt);
  return (
    <div className={clsx(
      'flex items-center gap-3 p-3 rounded-xl border transition-colors',
      order.status === 'ready'
        ? 'bg-green-500/10 border-green-500/30'
        : 'bg-[#2d3154] border-[#3d4270]'
    )}>
      <StatusIcon status={order.status} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-mono font-bold text-white">
            #{order.referenceNo?.split('-').pop()}
          </span>
          <StatusBadge status={order.status} />
        </div>
        <p className="text-xs text-gray-500 mt-0.5 truncate">
          {order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
          {order.table?.name ? ` · Table ${order.table.name}` : ''}
        </p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-xs font-mono text-gray-400">{formatElapsed(elapsed)}</p>
        <p className="text-xs font-semibold text-orange-400 mt-0.5">
          RS {(order.total || 0).toFixed(2)}
        </p>
      </div>
    </div>
  );
};

const ActiveOrdersPanel = ({ onClose }) => {
  const { data, isLoading } = useGetOrdersQuery({
    status: 'confirmed,preparing,ready',
    limit:  30,
  }, { pollingInterval: 15000 });

  const orders = data?.data || [];

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative ml-auto w-full max-w-sm bg-[#1e2235] border-l border-[#2d3154] h-full flex flex-col animate-slide-up shadow-2xl">

        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2d3154]">
          <div>
            <h2 className="font-bold text-white text-sm">Active Orders</h2>
            <p className="text-xs text-gray-500 mt-0.5">{orders.length} in progress</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-400">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2 scrollbar-hide">
          {isLoading ? (
            [...Array(4)].map((_, i) => (
              <div key={i} className="h-16 bg-[#2d3154] rounded-xl animate-pulse" />
            ))
          ) : orders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-2">
              <CheckCircle2 size={40} strokeWidth={1} />
              <p className="text-sm">No active orders</p>
            </div>
          ) : (
            orders.map((order) => <OrderRow key={order._id} order={order} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default ActiveOrdersPanel;