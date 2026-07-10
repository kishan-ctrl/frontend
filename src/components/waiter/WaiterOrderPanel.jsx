import { useState }              from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { X, Send, PauseCircle, StickyNote } from 'lucide-react';
import { useGetMenuItemsQuery }   from '../../features/menu/menuApi';
import { useGetCategoriesQuery }  from '../../features/menu/menuApi';
import { useCreateOrderMutation } from '../../features/orders/ordersApi';
import {
  addToCart, clearCart, setSelectedTable,
  setOrderType, setKitchenNotes,
  selectCart, selectCartTotals, selectKitchenNotes,
} from '../../features/pos/posSlice';
import { Plus, Minus, Trash2, ChefHat } from 'lucide-react';
import { clsx }  from 'clsx';
import toast      from 'react-hot-toast';

// Re-use posSlice cart for waiter orders
const WaiterOrderPanel = ({ table, onClose }) => {
  const dispatch  = useDispatch();
  const [catId,   setCatId]   = useState(null);
  const [search,  setSearch]  = useState('');
  const [notes,   setNotes]   = useState('');
  const [showNotes, setShowNotes] = useState(false);

  const cart         = useSelector(selectCart);
  const totals       = useSelector(selectCartTotals);
  const kitchenNotes = useSelector(selectKitchenNotes);

  const { data: menuData } = useGetMenuItemsQuery({ category: catId || undefined, active: true });
  const { data: catData  } = useGetCategoriesQuery({});
  const [createOrder, { isLoading }] = useCreateOrderMutation();

  const items      = menuData?.data      || [];
  const categories = catData?.data?.categories || [];

  const filtered = items.filter((i) =>
    !search || i.name.toLowerCase().includes(search.toLowerCase())
  );

  const handleAdd = (item) => {
    dispatch(addToCart({ menuItemId: item._id, name: item.name, price: item.price }));
  };

  const handleSendToKitchen = async () => {
    if (!cart.length) return toast.error('Add items first');
    try {
      dispatch(setSelectedTable(table));
      dispatch(setOrderType('dine_in'));
      await createOrder({
        type:         'dine_in',
        table:        table._id,
        status:       'confirmed',
        kitchenNotes: kitchenNotes,
        items: cart.map((i) => ({
          menuItem: i.menuItemId,
          quantity: i.quantity,
          notes:    i.notes,
        })),
        taxRate: 15,
      }).unwrap();

      dispatch(clearCart());
      toast.success('Order sent to kitchen!');
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to send order');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative ml-auto h-full w-full max-w-2xl bg-white flex flex-col shadow-2xl animate-slide-up">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 shrink-0">
          <div>
            <h2 className="font-semibold text-gray-900">Take Order — {table.name}</h2>
            <p className="text-xs text-gray-400">{cart.length} item{cart.length !== 1 ? 's' : ''} in order</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100">
            <X size={18} className="text-gray-400" />
          </button>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* ── Menu Side ──────────────────────────── */}
          <div className="flex flex-col flex-1 border-r border-gray-100 overflow-hidden">
            {/* Search */}
            <div className="px-4 py-3 border-b border-gray-100">
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search menu..."
                className="input text-sm"
              />
            </div>

            {/* Categories */}
            <div className="flex gap-2 px-4 py-2 overflow-x-auto scrollbar-hide border-b border-gray-100 shrink-0">
              <button
                onClick={() => setCatId(null)}
                className={clsx(
                  'px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0',
                  !catId ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'
                )}
              >All</button>
              {categories.map((c) => (
                <button
                  key={c._id}
                  onClick={() => setCatId(c._id)}
                  className={clsx(
                    'px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0',
                    catId === c._id ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600'
                  )}
                >{c.name}</button>
              ))}
            </div>

            {/* Items */}
            <div className="flex-1 overflow-y-auto p-4 grid grid-cols-2 gap-2.5">
              {filtered.map((item) => (
                <button
                  key={item._id}
                  onClick={() => handleAdd(item)}
                  className="bg-gray-50 border border-gray-200 rounded-xl p-3 text-left hover:border-indigo-400 hover:bg-indigo-50 active:scale-95 transition-all"
                >
                  <p className="text-sm font-semibold text-gray-800 line-clamp-2">{item.name}</p>
                  <p className="text-sm font-bold text-indigo-600 mt-1">RS {item.price.toFixed(2)}</p>
                </button>
              ))}
            </div>
          </div>

          {/* ── Cart Side ──────────────────────────── */}
          <div className="w-64 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-gray-300 gap-2 py-8">
                  <span className="text-4xl">🛒</span>
                  <p className="text-xs">Empty</p>
                </div>
              ) : cart.map((item, i) => (
                <WaiterCartItem key={i} item={item} index={i} />
              ))}
            </div>

            {/* Notes toggle */}
            <div className="px-3 pb-1">
              <button
                onClick={() => setShowNotes(!showNotes)}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-700"
              >
                <StickyNote size={12} />
                Kitchen notes
              </button>
              {showNotes && (
                <textarea
                  value={kitchenNotes}
                  onChange={(e) => dispatch(setKitchenNotes(e.target.value))}
                  placeholder="e.g. no onions, extra spicy..."
                  rows={2}
                  className="input text-xs mt-1.5 resize-none"
                />
              )}
            </div>

            {/* Totals */}
            <div className="border-t border-gray-100 px-3 py-3 space-y-1 text-xs">
              <div className="flex justify-between text-gray-500">
                <span>Subtotal</span>
                <span>RS {totals.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-500">
                <span>VAT 15%</span>
                <span>RS {totals.taxAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-gray-900 text-sm pt-1 border-t">
                <span>Total</span>
                <span>RS {totals.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Send */}
            <div className="p-3">
              <button
                onClick={handleSendToKitchen}
                disabled={isLoading || !cart.length}
                className="w-full flex items-center justify-center gap-2 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl text-sm font-semibold disabled:opacity-60 transition-colors"
              >
                <ChefHat size={15} />
                {isLoading ? 'Sending...' : 'Send to Kitchen'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const WaiterCartItem = ({ item, index }) => {
  const dispatch = useDispatch();
  return (
    <div className="flex items-center gap-2 bg-gray-50 rounded-lg px-2 py-2">
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-gray-800 truncate">{item.name}</p>
        <p className="text-xs text-indigo-600">RS {item.total.toFixed(2)}</p>
      </div>
      <div className="flex items-center gap-1">
        <button
          onClick={() => dispatch(
            require('../../features/pos/posSlice').updateCartQty({ index, quantity: item.quantity - 1 })
          )}
          className="w-5 h-5 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center"
        >
          <Minus size={9} />
        </button>
        <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
        <button
          onClick={() => dispatch(
            require('../../features/pos/posSlice').updateCartQty({ index, quantity: item.quantity + 1 })
          )}
          className="w-5 h-5 rounded-full bg-indigo-100 hover:bg-indigo-200 text-indigo-600 flex items-center justify-center"
        >
          <Plus size={9} />
        </button>
        <button
          onClick={() => dispatch(require('../../features/pos/posSlice').removeFromCart(index))}
          className="w-5 h-5 rounded-full hover:bg-red-100 text-gray-300 hover:text-red-500 flex items-center justify-center ml-0.5"
        >
          <Trash2 size={9} />
        </button>
      </div>
    </div>
  );
};

// Add selectKitchenNotes selector to posSlice if missing
export default WaiterOrderPanel;