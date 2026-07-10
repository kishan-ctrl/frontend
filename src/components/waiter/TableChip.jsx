import { clsx }           from 'clsx';
import { useOrderTimer, formatElapsed } from '../../hooks/useOrderTimer';
import { Users, Clock }   from 'lucide-react';

const STATUS_CONFIG = {
  available: {
    bg:     'bg-emerald-500/15 border-emerald-500/50 hover:bg-emerald-500/25',
    text:   'text-emerald-300',
    badge:  'bg-emerald-500',
    label:  'Available',
    ring:   '',
  },
  occupied: {
    bg:     'bg-red-500/15 border-red-500/50 hover:bg-red-500/25',
    text:   'text-red-300',
    badge:  'bg-red-500',
    label:  'Occupied',
    ring:   'ring-1 ring-red-500/30',
  },
  reserved: {
    bg:     'bg-purple-500/15 border-purple-500/50 hover:bg-purple-500/25',
    text:   'text-purple-300',
    badge:  'bg-purple-500',
    label:  'Reserved',
    ring:   '',
  },
  cleaning: {
    bg:     'bg-amber-500/15 border-amber-500/50 hover:bg-amber-500/25',
    text:   'text-amber-300',
    badge:  'bg-amber-500',
    label:  'Cleaning',
    ring:   '',
  },
};

const SHAPE_STYLES = {
  square:    'rounded-xl w-32',
  round:     'rounded-full w-28',
  rectangle: 'rounded-xl w-44',
};

// Shows live timer only if order is active
const TableTimer = ({ createdAt }) => {
  const elapsed = useOrderTimer(createdAt);
  return (
    <span className="text-xs font-mono text-slate-400 flex items-center gap-0.5">
      <Clock size={9} />
      {formatElapsed(elapsed)}
    </span>
  );
};

const TableChip = ({ table, selected, editMode }) => {
  const cfg    = STATUS_CONFIG[table.status] || STATUS_CONFIG.available;
  const shape  = SHAPE_STYLES[table.shape]   || SHAPE_STYLES.square;
  const order  = table.currentOrder;
  const isReady = order?.status === 'ready';

  return (
    <div
      className={clsx(
        'border-2 p-3 flex flex-col items-center gap-1.5 transition-all duration-200 select-none min-h-[88px] justify-center',
        shape,
        cfg.bg,
        cfg.ring,
        selected && 'ring-2 ring-white/40 scale-105',
        editMode  && 'opacity-90',
        isReady   && 'ring-2 ring-green-400/60 animate-pulse-soft'
      )}
    >
      {/* Status dot */}
      <div className="flex items-center gap-1.5 w-full justify-center">
        <span className={clsx('w-2 h-2 rounded-full shrink-0', cfg.badge,
          table.status === 'occupied' && 'animate-pulse'
        )} />
        <span className="text-xs font-bold text-white truncate max-w-[80px]">{table.name}</span>
      </div>

      {/* Capacity */}
      <div className="flex items-center gap-1 text-slate-400">
        <Users size={10} />
        <span className="text-xs">{table.capacity}</span>
      </div>

      {/* Order info when occupied */}
      {table.status === 'occupied' && order && (
        <div className="flex flex-col items-center gap-0.5">
          <span className="text-xs text-slate-300 font-mono">#{order.referenceNo?.split('-').pop()}</span>
          <TableTimer createdAt={order.createdAt} />
          {isReady ? (
            <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full font-semibold mt-0.5">
              ✓ Serve
            </span>
          ) : (
            <span className={clsx('text-xs px-2 py-0.5 rounded-full mt-0.5 font-medium', {
              'bg-yellow-900/50 text-yellow-300': order.status === 'pending',
              'bg-blue-900/50   text-blue-300':   order.status === 'preparing' || order.status === 'confirmed',
              'bg-gray-700      text-gray-400':    !order.status,
            })}>
              {order.status === 'preparing' || order.status === 'confirmed' ? 'Cooking' : order.status}
            </span>
          )}
        </div>
      )}

      {/* Reserved label */}
      {table.status === 'reserved' && (
        <span className="text-xs text-purple-300 font-medium">Reserved</span>
      )}

      {/* Cleaning label */}
      {table.status === 'cleaning' && (
        <span className="text-xs text-amber-300 font-medium">Cleaning</span>
      )}

      {/* Edit mode drag hint */}
      {editMode && (
        <span className="text-xs text-slate-600 mt-0.5">⠿ drag</span>
      )}
    </div>
  );
};

export default TableChip;