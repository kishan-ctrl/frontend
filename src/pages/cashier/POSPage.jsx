import { useState, useCallback, useRef } from 'react';
import { useDispatch, useSelector }       from 'react-redux';
import toast                              from 'react-hot-toast';
import axios                              from '../../services/axiosInstance';

import SessionGuard   from '../../components/pos/SessionGuard';
import ProductGrid    from '../../components/pos/ProductGrid';
import CartPanel      from '../../components/pos/CartPanel';
import OrderTypeBar   from '../../components/pos/OrderTypeBar';
import PaymentModal   from '../../components/pos/PaymentModal';
import HoldOrderModal from '../../components/pos/HoldOrderModal';

import {
  selectCart, selectCartTotals, selectOrderType,
  selectSelectedTable, selectCustomer, selectDiscount,
  clearCart, holdOrder,
} from '../../features/pos/posSlice';
import { saveOfflineOrder }  from '../../offline/db';
import { queueOrder }        from '../../features/offline/offlineSlice';

const POSPage = () => {
  const dispatch    = useDispatch();
  const searchRef   = useRef(null);

  const [showPayment,  setShowPayment]  = useState(false);
  const [showHold,     setShowHold]     = useState(false);
  const [categoryId,   setCategoryId]   = useState(null);
  const [search,       setSearch]       = useState('');

  // Track order created by Kitchen button (so Charge can reuse it)
  const [pendingOrderId,    setPendingOrderId]    = useState(null);
  const [pendingOrderTotals, setPendingOrderTotals] = useState(null);

  const [sending,  setSending]  = useState(false);

  const cart      = useSelector(selectCart);
  const totals    = useSelector(selectCartTotals);
  const orderType = useSelector(selectOrderType);
  const table     = useSelector(selectSelectedTable);
  const customer  = useSelector(selectCustomer);
  const discount  = useSelector(selectDiscount);
  const isOnline  = useSelector((s) => s.offline.isOnline);

  // ── Build base payload ──────────────────────────
  const buildPayload = useCallback(() => ({
    type:         orderType,
    table:        table?._id,
    customer:     customer?._id,
    customerName: customer?.name || '',
    items: cart.map((i) => ({
      menuItem: i.menuItemId,
      quantity: i.quantity,
      variant:  i.variant,
      options:  i.options,
      notes:    i.notes,
    })),
    discount:     discount?.value,
    discountType: discount?.type,
    taxRate:      15,
  }), [cart, orderType, table, customer, discount]);

  // ── FLOW 1: → Kitchen button ────────────────────
  // Creates order + sends to kitchen, does NOT pay yet
  const sendToKitchen = useCallback(async () => {
    if (!cart.length) { toast.error('Cart is empty'); return; }
    setSending(true);

    const payload = {
      ...buildPayload(),
      kitchenNotes: '',
    };

    if (!isOnline) {
      const offlineOrder = {
        ...payload,
        offlineId: `off_${Date.now()}`,
        queuedAt:  new Date().toISOString(),
      };
      await saveOfflineOrder(offlineOrder);
      dispatch(queueOrder(offlineOrder));
      dispatch(clearCart());
      setPendingOrderId(null);
      toast.success('Order saved offline — will sync when online', { icon: '📴' });
      setSending(false);
      return;
    }

    try {
      const { data } = await axios.post('/pos/send-to-kitchen', payload);
      const newOrderId = data.data.order._id;
      setPendingOrderId(newOrderId);  // Store for Charge button to reuse
      setPendingOrderTotals(totals);  // Store totals so PaymentModal shows correct amount
      dispatch(clearCart());
      toast.success('Order sent to kitchen! 🍳 Click Charge to take payment.');
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to send to kitchen');
    } finally {
      setSending(false);
    }
  }, [cart, buildPayload, isOnline, dispatch]);

  // ── FLOW 2: Charge button ───────────────────────
  // Opens payment modal — passes pendingOrderId if kitchen was already hit
  const handleCharge = useCallback(() => {
    if (!cart.length && !pendingOrderId) {
      toast.error('Cart is empty');
      return;
    }
    setShowPayment(true);
  }, [cart, pendingOrderId]);

  const handleHold = useCallback((reason) => {
    dispatch(holdOrder({ cart, orderType, table, customer, discount, reason }));
    dispatch(clearCart());
    setPendingOrderId(null);
    setShowHold(false);
    toast.success('Order held');
  }, [cart, orderType, table, customer, discount, dispatch]);

  const handlePaymentDone = useCallback(() => {
    dispatch(clearCart());
    setPendingOrderId(null);
    setPendingOrderTotals(null);
    setShowPayment(false);
  }, [dispatch]);

  return (
    <SessionGuard>
      <div className="flex h-screen bg-gray-100 overflow-hidden -m-6">
        <div className="flex flex-col flex-1 overflow-hidden">
          <OrderTypeBar />
          <ProductGrid
            categoryId={categoryId}
            onCategoryChange={setCategoryId}
            search={search}
            onSearchChange={setSearch}
            searchRef={searchRef}
          />
        </div>

        <CartPanel
          onPay={handleCharge}
          onKitchen={sendToKitchen}
          onHold={() => cart.length ? setShowHold(true) : toast.error('Cart is empty')}
          onClear={() => { dispatch(clearCart()); setPendingOrderId(null); setPendingOrderTotals(null); }}
          isCreating={sending}
          pendingOrderId={pendingOrderId}  // show indicator when order is in kitchen
        />
      </div>

      <PaymentModal
        open={showPayment}
        onClose={() => setShowPayment(false)}
        orderPayload={buildPayload()}
        totals={pendingOrderId ? pendingOrderTotals : totals}
        pendingOrderId={pendingOrderId}   // reuse existing order if kitchen was hit
        onPaymentDone={handlePaymentDone}
      />

      <HoldOrderModal
        open={showHold}
        onClose={() => setShowHold(false)}
        onConfirm={handleHold}
      />
    </SessionGuard>
  );
};

export default POSPage;