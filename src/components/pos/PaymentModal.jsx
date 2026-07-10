import { useState }        from 'react';
import { useDispatch }     from 'react-redux';
import { X, CreditCard,
         Banknote, Ticket,
         Loader2 }         from 'lucide-react';
import { clsx }            from 'clsx';
import axios               from '../../services/axiosInstance';
import toast               from 'react-hot-toast';

const QUICK_CASH = [50, 100, 200, 500];
const METHODS    = [
  { key: 'cash',    label: 'Cash',    icon: Banknote   },
  { key: 'card',    label: 'Card',    icon: CreditCard },
  { key: 'voucher', label: 'Voucher', icon: Ticket     },
];

const PaymentModal = ({
  open, onClose,
  orderPayload,        // cart items + type etc.
  totals,
  pendingOrderId,      // if cashier already hit Kitchen, reuse this order
  onPaymentDone,       // callback on success
}) => {
  const [method,      setMethod]      = useState('cash');
  const [cashGiven,   setCashGiven]   = useState('');
  const [cardRef,     setCardRef]     = useState('');
  const [voucherCode, setVoucherCode] = useState('');
  const [loading,     setLoading]     = useState(false);

  const change = method === 'cash'
    ? Math.max(0, parseFloat(cashGiven || 0) - (totals?.total || 0))
    : 0;

  const handleCharge = async () => {
    if (method === 'cash' && parseFloat(cashGiven || 0) < (totals?.total || 0)) {
      toast.error('Cash given is less than total amount');
      return;
    }

    setLoading(true);
    try {
      const body = {
        paymentMethod: method,
        cashReceived:  method === 'cash'    ? parseFloat(cashGiven)   : undefined,
        cardReference: method === 'card'    ? cardRef                 : undefined,
        voucherCode:   method === 'voucher' ? voucherCode             : undefined,
      };

      if (pendingOrderId) {
        // Order already in kitchen — just process payment
        body.orderId = pendingOrderId;
      } else {
        // Fresh charge — create order AND send to kitchen
        Object.assign(body, orderPayload);
      }

      const { data } = await axios.post('/pos/charge', body);

      const changeAmt = data.data.change || 0;
      let   msg       = 'Payment successful!';
      if (method === 'cash' && changeAmt > 0) {
        msg = `Payment successful! Change: SAR ${changeAmt.toFixed(2)}`;
      }

      toast.success(msg, { duration: 4000 });
      onPaymentDone?.();
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (!open) return null;

  const displayTotal = totals?.total || 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Process Payment</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        <div className="p-6 space-y-5">

          {/* Pending order indicator */}
          {pendingOrderId && (
            <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg">
              <span className="text-green-600 text-sm">✓</span>
              <p className="text-sm text-green-700 font-medium">
                Order already in kitchen — processing payment only
              </p>
            </div>
          )}

          {/* Amount Due */}
          <div className="bg-primary-50 rounded-xl p-4 text-center">
            <p className="text-sm text-primary-600 font-medium">Amount Due</p>
            <p className="text-4xl font-bold text-primary-700 mt-1">
              SAR {displayTotal.toFixed(2)}
            </p>
          </div>

          {/* Payment Methods */}
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Payment Method</p>
            <div className="grid grid-cols-3 gap-2">
              {METHODS.map(({ key, label, icon: Icon }) => (
                <button
                  key={key}
                  onClick={() => setMethod(key)}
                  className={clsx(
                    'flex flex-col items-center gap-1.5 py-3 rounded-xl border-2 text-xs font-medium transition-all',
                    method === key
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 text-gray-600 hover:border-gray-300'
                  )}
                >
                  <Icon size={20} />
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Cash Input */}
          {method === 'cash' && (
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Cash Given
              </label>
              <input
                type="number"
                value={cashGiven}
                onChange={(e) => setCashGiven(e.target.value)}
                placeholder="0.00"
                className="input text-lg font-semibold text-center"
                autoFocus
              />
              <div className="flex gap-2 mt-2">
                {QUICK_CASH.map((amt) => (
                  <button
                    key={amt}
                    onClick={() => setCashGiven(String(amt))}
                    className="flex-1 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium text-gray-700"
                  >
                    {amt}
                  </button>
                ))}
              </div>
              {change > 0 && (
                <div className="mt-3 flex justify-between bg-green-50 rounded-lg p-3">
                  <span className="text-sm text-green-700 font-medium">Change</span>
                  <span className="text-sm text-green-700 font-bold">
                    SAR {change.toFixed(2)}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Card Reference */}
          {method === 'card' && (
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Transaction Reference
              </label>
              <input
                type="text"
                value={cardRef}
                onChange={(e) => setCardRef(e.target.value)}
                placeholder="Card terminal reference..."
                className="input"
                autoFocus
              />
            </div>
          )}

          {/* Voucher Code */}
          {method === 'voucher' && (
            <div>
              <label className="text-sm font-medium text-gray-700 mb-2 block">
                Voucher Code
              </label>
              <input
                type="text"
                value={voucherCode}
                onChange={(e) => setVoucherCode(e.target.value.toUpperCase())}
                placeholder="Enter voucher code..."
                className="input tracking-widest font-mono uppercase"
                autoFocus
              />
            </div>
          )}

          {/* Order Summary */}
          <div className="border-t pt-3 space-y-1 text-sm">
            <div className="flex justify-between text-gray-500">
              <span>Subtotal</span>
              <span>SAR {(totals?.subtotal || 0).toFixed(2)}</span>
            </div>
            {(totals?.discountAmt || 0) > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Discount</span>
                <span>- SAR {(totals.discountAmt).toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-gray-500">
              <span>VAT 15%</span>
              <span>SAR {(totals?.taxAmount || 0).toFixed(2)}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 text-base pt-1 border-t">
              <span>Total</span>
              <span>SAR {displayTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 pb-6">
          <button
            onClick={handleCharge}
            disabled={loading}
            className="btn-primary w-full py-3.5 justify-center text-base font-semibold"
          >
            {loading
              ? <><Loader2 size={18} className="animate-spin" /> Processing…</>
              : `Charge SAR ${displayTotal.toFixed(2)}`
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentModal;