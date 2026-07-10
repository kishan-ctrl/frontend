import { useState } from 'react';
import { X }        from 'lucide-react';
import { useGetOrdersQuery } from '../../features/orders/ordersApi';

const HoldOrderModal = ({ open, onClose, onConfirm }) => {
  const [reason, setReason] = useState('');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-sm animate-slide-up">
        <div className="flex items-center justify-between px-5 py-4 border-b">
          <h2 className="font-semibold text-gray-900">Hold Order</h2>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100">
            <X size={16} />
          </button>
        </div>
        <div className="p-5 space-y-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Reason (optional)</label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="input resize-none"
              placeholder="Enter hold reason..."
              autoFocus
            />
          </div>
          <div className="flex gap-3">
            <button onClick={onClose}          className="btn-secondary flex-1 justify-center">Cancel</button>
            <button onClick={() => { onConfirm(reason); setReason(''); }} className="btn-primary  flex-1 justify-center">Hold Order</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HoldOrderModal;