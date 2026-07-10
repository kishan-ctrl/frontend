import { clsx }  from 'clsx';
import toast      from 'react-hot-toast';
import { Clock, ChefHat, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useOrderTimer, formatElapsed, getUrgencyLevel } from '../../hooks/useOrderTimer';
import {
  useStartPreparingMutation,
  useMarkAllReadyMutation,
  useUpdateKitchenItemStatusMutation,
} from '../../features/kitchen/kitchenApi';

const ORDER_TYPE_LABEL = {
  dine_in:   { label: 'Dine In',   color: 'bg-indigo-900/50 text-indigo-300' },
  take_away: { label: 'Take Away', color: 'bg-cyan-900/50   text-cyan-300'   },
  pickup:    { label: 'Pickup',    color: 'bg-teal-900/50   text-teal-300'   },
};

const URGENCY_STYLES = {
  low:      { card: 'border-gray-700',  timer: 'text-gray-400',   bg: 'bg-gray-800'  },
  medium:   { card: 'border-yellow-600/50', timer: 'text-yellow-400', bg: 'bg-gray-800' },
  high:     { card: 'border-orange-500/60', timer: 'text-orange-400', bg: 'bg-orange-950/30' },
  critical: { card: 'border-red-500/70',    timer: 'text-red-400 animate-pulse-soft', bg: 'bg-red-950/30' },
};

const KitchenOrderCard = ({ order, compact = false }) => {
  const elapsed  = useOrderTimer(order.createdAt);
  const urgency  = getUrgencyLevel(elapsed);
  const styles   = URGENCY_STYLES[urgency];
  const typeInfo = ORDER_TYPE_LABEL[order.type] || { label: order.type, color: 'bg-gray-700 text-gray-300' };

  const [startPreparing, { isLoading: starting }] = useStartPreparingMutation();
  const [markReady,      { isLoading: readying }] = useMarkAllReadyMutation();

  const handleStart = async () => {
    try {
      await startPreparing(order._id).unwrap();
      toast.success('Started preparing', { duration: 1000 });
    } catch { toast.error('Failed to update'); }
  };

  const handleReady = async () => {
    try {
      await markReady(order._id).unwrap();
      toast.success('Order ready!', { duration: 1000 });
    } catch { toast.error('Failed to update'); }
  };

  return (
    <div className={clsx(
      'rounded-xl border bg-gray-900 flex flex-col overflow-hidden transition-all duration-300',
      styles.card, styles.bg,
      urgency === 'critical' && 'ring-1 ring-red-500/30'
    )}>
      {/* Card Header */}
      <div className="flex items-start justify-between px-3.5 pt-3 pb-2.5">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono font-bold text-white text-sm">
              #{order.referenceNo?.split('-').pop()}
            </span>
            <span className={clsx('text-xs px-2 py-0.5 rounded-full font-medium', typeInfo.color)}>
              {typeInfo.label}
            </span>
            {order.table && (
              <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded-full">
                Table {order.table.name}
              </span>
            )}
          </div>
          {!compact && order.customerName && (
            <p className="text-xs text-gray-500 mt-0.5 truncate">{order.customerName}</p>
          )}
        </div>

        {/* Timer */}
        <div className={clsx('flex items-center gap-1 text-sm font-mono font-bold shrink-0 ml-2', styles.timer)}>
          {urgency === 'critical' && <AlertTriangle size={12} />}
          {urgency === 'high'     && <Clock size={12} />}
          {formatElapsed(elapsed)}
        </div>
      </div>

      {/* Items List */}
      <div className={clsx('px-3.5 flex-1', compact ? 'pb-2' : 'pb-3')}>
        <div className="space-y-1.5">
          {order.items.map((item) => (
            <KitchenItemRow key={item._id} item={item} orderId={order._id} compact={compact} />
          ))}
        </div>

        {order.kitchenNotes && (
          <div className="mt-2.5 bg-yellow-900/30 border border-yellow-700/40 rounded-lg px-3 py-2">
            <p className="text-xs text-yellow-300">📝 {order.kitchenNotes}</p>
          </div>
        )}
      </div>

      {/* Action Buttons */}
      <div className="px-3.5 pb-3.5 pt-1 flex gap-2">
        {order.status === 'pending' && (
          <button
            onClick={handleStart}
            disabled={starting}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-colors disabled:opacity-60"
          >
            <ChefHat size={13} />
            {starting ? 'Starting...' : 'Start Preparing'}
          </button>
        )}

        {order.status === 'preparing' && (
          <>
            <div className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-900/40 border border-blue-700/40 text-blue-300 text-xs font-medium">
              <ChefHat size={13} className="animate-bounce" />
              Preparing
            </div>
            <button
              onClick={handleReady}
              disabled={readying}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-green-600 hover:bg-green-500 text-white text-xs font-semibold transition-colors disabled:opacity-60"
            >
              <CheckCircle2 size={13} />
              {readying ? 'Updating...' : 'Mark Ready'}
            </button>
          </>
        )}

        {order.status === 'ready' && (
          <div className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-green-900/40 border border-green-600/50 text-green-300 text-xs font-semibold">
            <CheckCircle2 size={13} />
            Ready to Pick Up
          </div>
        )}

        {order.status === 'confirmed' && (
          <button
            onClick={handleStart}
            disabled={starting}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-yellow-600 hover:bg-yellow-500 text-white text-xs font-semibold transition-colors disabled:opacity-60"
          >
            <ChefHat size={13} />
            {starting ? 'Starting...' : 'Start Now'}
          </button>
        )}
      </div>
    </div>
  );
};

const ITEM_STATUS_STYLES = {
  pending:   { dot: 'bg-gray-500', text: 'text-gray-400' },
  preparing: { dot: 'bg-blue-400 animate-pulse', text: 'text-blue-300' },
  ready:     { dot: 'bg-green-400', text: 'text-green-400 line-through opacity-60' },
  served:    { dot: 'bg-gray-600',  text: 'text-gray-600 line-through opacity-40' },
};

const KitchenItemRow = ({ item, orderId, compact }) => {
  const [updateStatus, { isLoading }] = useUpdateKitchenItemStatusMutation();
  const styles = ITEM_STATUS_STYLES[item.status] || ITEM_STATUS_STYLES.pending;

  const cycleStatus = async () => {
    const next = {
      pending:   'preparing',
      preparing: 'ready',
      ready:     'served',
      served:    'served',
    }[item.status];
    if (next === item.status) return;
    try {
      await updateStatus({ orderId, itemId: item._id, status: next }).unwrap();
    } catch { }
  };

  return (
    <button
      onClick={cycleStatus}
      disabled={isLoading || item.status === 'served'}
      className="w-full flex items-center gap-2.5 group text-left disabled:cursor-default"
    >
      {/* Status dot */}
      <span className={clsx('w-2 h-2 rounded-full shrink-0 mt-0.5', styles.dot)} />

      {/* Item details */}
      <div className="flex-1 min-w-0">
        <span className={clsx('text-sm font-medium', styles.text)}>
          <span className="text-orange-400 font-bold mr-1">×{item.quantity}</span>
          {item.name}
        </span>
        {item.variant && (
          <span className="text-xs text-gray-600 ml-1">({item.variant})</span>
        )}
        {!compact && item.notes && (
          <p className="text-xs text-yellow-500/80 mt-0.5">↳ {item.notes}</p>
        )}
        {!compact && item.options?.length > 0 && (
          <p className="text-xs text-gray-600 mt-0.5">
            {item.options.map((o) => o.name).join(', ')}
          </p>
        )}
      </div>

      {/* Tap hint */}
      {item.status !== 'ready' && item.status !== 'served' && (
        <span className="text-xs text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          tap →
        </span>
      )}
    </button>
  );
};



export default KitchenOrderCard;