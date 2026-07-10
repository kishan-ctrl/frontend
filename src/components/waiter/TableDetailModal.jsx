import { X, UtensilsCrossed, Clock, DollarSign, Users } from 'lucide-react';
import { useGetTableByIdQuery }   from '../../features/seating/tableApi';
import { useUpdateTableStatusMutation } from '../../features/seating/tableApi';
import { useOrderTimer, formatElapsed } from '../../hooks/useOrderTimer';
import StatusBadge from '../common/StatusBadge';
import toast       from 'react-hot-toast';
import { clsx }    from 'clsx';

const STATUS_ACTIONS = [
  { status: 'available', label: 'Mark Available', color: 'bg-green-600 hover:bg-green-700' },
  { status: 'reserved',  label: 'Mark Reserved',  color: 'bg-purple-600 hover:bg-purple-700' },
  { status: 'cleaning',  label: 'Needs Cleaning', color: 'bg-yellow-500 hover:bg-yellow-600' },
];

const TableDetailModal = ({ table, onClose, onTakeOrder }) => {
  const { data, isLoading }    = useGetTableByIdQuery(table._id);
  const [updateStatus, { isLoading: updating }] = useUpdateTableStatusMutation();
  const tableData = data?.data?.table || table;
  const order     = tableData.currentOrder;

  const handleStatusChange = async (status) => {
    try {
      await updateStatus({ id: table._id, status }).unwrap();
      toast.success(`Table marked as ${status}`);
      onClose();
    } catch { toast.error('Failed to update status'); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-md animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <UtensilsCrossed size={18} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">{tableData.name}</h2>
              <p className="text-xs text-gray-400 flex items-center gap-1">
                <Users size={11} /> {tableData.capacity} seats
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <StatusBadge status={tableData.status} />
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
              <X size={16} className="text-gray-400" />
            </button>
          </div>
        </div>

        <div className="p-5 space-y-4">
          {/* Current Order */}
          {isLoading ? (
            <div className="skeleton h-24 rounded-xl" />
          ) : order ? (
            <OrderSummaryCard order={order} />
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-gray-400 gap-1">
              <span className="text-3xl">🪑</span>
              <p className="text-sm">Table is free</p>
            </div>
          )}

          {/* Actions */}
          <div className="space-y-2">
            {tableData.status === 'available' && (
              <button
                onClick={onTakeOrder}
                className="w-full btn-primary justify-center py-3 text-sm"
              >
                <UtensilsCrossed size={15} />
                Take New Order
              </button>
            )}

            {tableData.status === 'occupied' && (
              <button
                onClick={onTakeOrder}
                className="w-full btn-secondary justify-center py-2.5 text-sm"
              >
                View / Add to Order
              </button>
            )}

            <div className="grid grid-cols-3 gap-2">
              {STATUS_ACTIONS
                .filter((a) => a.status !== tableData.status)
                .map(({ status, label, color }) => (
                  <button
                    key={status}
                    onClick={() => handleStatusChange(status)}
                    disabled={updating}
                    className={clsx(
                      'py-2 rounded-lg text-white text-xs font-medium transition-colors disabled:opacity-60',
                      color
                    )}
                  >
                    {label}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const OrderSummaryCard = ({ order }) => {
  const elapsed = useOrderTimer(order.createdAt);

  return (
    <div className="bg-gray-50 rounded-xl p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span className="font-mono font-bold text-gray-800 text-sm">
          #{order.referenceNo?.split('-').pop()}
        </span>
        <StatusBadge status={order.status} />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Clock size={14} className="text-gray-400" />
          {formatElapsed(elapsed)}
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <DollarSign size={14} className="text-gray-400" />
          RS {(order.total || 0).toFixed(2)}
        </div>
      </div>

      {/* Items preview */}
      <div className="space-y-1 max-h-32 overflow-y-auto">
        {order.items?.map((item, i) => (
          <div key={i} className="flex items-center justify-between text-xs text-gray-600">
            <span className="flex items-center gap-1.5">
              <span className={clsx(
                'w-1.5 h-1.5 rounded-full',
                item.status === 'ready'    ? 'bg-green-400' :
                item.status === 'preparing'? 'bg-blue-400'  : 'bg-gray-300'
              )} />
              ×{item.quantity} {item.name}
            </span>
            <span>RS {item.total?.toFixed(2)}</span>
          </div>
        ))}
      </div>

      {order.status === 'ready' && (
        <div className="bg-green-50 border border-green-200 rounded-lg px-3 py-2 text-xs text-green-700 font-medium text-center">
          ✓ Order ready — please serve the table
        </div>
      )}
    </div>
  );
};

export default TableDetailModal;