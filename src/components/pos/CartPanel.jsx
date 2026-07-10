import { useDispatch, useSelector }   from 'react-redux';
import { Trash2, Plus, Minus, ChevronDown } from 'lucide-react';
import {
  selectCart, selectCartTotals, selectDiscount, selectVoucher,
  removeFromCart, updateCartQty, setDiscount, setVoucher,
} from '../../features/pos/posSlice';
import { clsx } from 'clsx';

const CartPanel = ({ onPay, onKitchen, onHold, onClear, isCreating, pendingOrderId }) => {
  const dispatch = useDispatch();
  const cart     = useSelector(selectCart);
  const totals   = useSelector(selectCartTotals);
  const discount = useSelector(selectDiscount);
  const voucher  = useSelector(selectVoucher);

  return (
    <div className="w-96 flex flex-col bg-white border-l border-gray-200 shrink-0">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
        <div>
          <h2 className="font-semibold text-gray-900 text-sm">Current Order</h2>
          <p className="text-xs text-gray-400">{totals.itemCount} item{totals.itemCount !== 1 ? 's' : ''}</p>
        </div>
        {cart.length > 0 && (
          <button onClick={onClear} className="text-xs text-red-500 hover:text-red-700 font-medium">
            Clear all
          </button>
        )}
        {pendingOrderId && (
          <div className="mx-4 mb-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            <p className="text-xs text-green-700 font-medium">
              Order in kitchen — click Charge to collect payment
            </p>
          </div>
        )}

      </div>

      {/* Cart Items */}
      <div className="flex-1 overflow-y-auto py-2 scrollbar-hide">
        {cart.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-2">
            <span className="text-5xl">🛒</span>
            <p className="text-sm">Cart is empty</p>
            <p className="text-xs">Tap items to add</p>
          </div>
        ) : cart.map((item, index) => (
          <CartItem
            key={index}
            item={item}
            index={index}
            onQtyChange={(qty) => dispatch(updateCartQty({ index, quantity: qty }))}
            onRemove={() => dispatch(removeFromCart(index))}
          />
        ))}
      </div>

      {/* Totals */}
      <div className="border-t border-gray-100 px-4 pt-3 pb-1 space-y-1.5">
        <div className="flex justify-between text-sm text-gray-600">
          <span>Subtotal</span>
          <span>RS {totals.subtotal.toFixed(2)}</span>
        </div>
        {totals.discountAmt > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span>Discount</span>
            <span>- RS {totals.discountAmt.toFixed(2)}</span>
          </div>
        )}
        <div className="flex justify-between text-sm text-gray-600">
          <span>VAT (15%)</span>
          <span>RS {totals.taxAmount.toFixed(2)}</span>
        </div>
        <div className="flex justify-between text-base font-bold text-gray-900 pt-1 border-t border-gray-100">
          <span>Total</span>
          <span>RS {totals.total.toFixed(2)}</span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="p-4 grid grid-cols-2 gap-2">
        <button
          onClick={onHold}
          className="btn-secondary py-2.5 justify-center text-xs"
        >
          Hold
        </button>
        <button
          onClick={onKitchen}
          disabled={isCreating || !cart.length}
          className="btn-secondary py-2.5 justify-center text-xs border-orange-300 text-orange-600 hover:bg-orange-50"
        >
          {isCreating ? 'Sending…' : '→ Kitchen'}
        </button>
        <button
          onClick={onPay}
          disabled={!cart.length}
          className="btn-primary col-span-2 py-3 justify-center text-sm font-semibold"
        >
          Charge RS {totals.total.toFixed(2)}
        </button>
      </div>
    </div>
  );
};

const CartItem = ({ item, index, onQtyChange, onRemove }) => (
  <div className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 group">
    <div className="flex-1 min-w-0">
      <p className="text-sm font-medium text-gray-800 truncate">{item.name}</p>
      {item.variant && <p className="text-xs text-gray-400">{item.variant}</p>}
      <p className="text-xs text-primary-600 font-medium">RS {item.total.toFixed(2)}</p>
    </div>
    <div className="flex items-center gap-1.5 shrink-0">
      <button
        onClick={() => onQtyChange(item.quantity - 1)}
        className="w-6 h-6 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center"
      >
        <Minus size={11} />
      </button>
      <span className="w-6 text-center text-sm font-semibold text-gray-800">{item.quantity}</span>
      <button
        onClick={() => onQtyChange(item.quantity + 1)}
        className="w-6 h-6 rounded-full bg-primary-100 hover:bg-primary-200 text-primary-600 flex items-center justify-center"
      >
        <Plus size={11} />
      </button>
      <button
        onClick={onRemove}
        className="w-6 h-6 rounded-full hover:bg-red-50 text-gray-300 hover:text-red-500 flex items-center justify-center ml-1 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <Trash2 size={12} />
      </button>
    </div>
  </div>
);

export default CartPanel;