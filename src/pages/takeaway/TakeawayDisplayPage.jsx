import { useState, useEffect, useCallback, useRef, memo } from 'react';
import { useParams }                                        from 'react-router-dom';
import { useSelector }                                      from 'react-redux';
import { selectCurrentUser }                                from '../../features/auth/authSlice';
import {
  useGetPublicDisplayOrdersQuery,
  useGetDisplayOrdersQuery,
} from '../../features/takeaway-display/takeawayDisplayApi';
import { useTakeawayDisplaySocket }    from '../../hooks/useTakeawayDisplaySocket';
import { MapPin, ShoppingBag, Timer,
         ChevronLeft, ChevronRight,
         Volume2, VolumeX, Maximize2,
         Wifi, WifiOff, Megaphone }    from 'lucide-react';

// ── Constants ─────────────────────────────────────────
const READY_CARDS_PER_PAGE     = 8;
const PREPARING_CARDS_PER_PAGE = 5;
const AUTO_SCROLL_INTERVAL     = 6000;

// ── LiveClock ─────────────────────────────────────────
const LiveClock = memo(() => {
  const [time, setTime] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="text-right">
      <p className="font-bold text-gray-800 tabular-nums"
        style={{ fontSize: 'clamp(1rem, 2vw, 1.5rem)' }}>
        🕐 {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
      </p>
      <p className="text-gray-500 mt-0.5"
        style={{ fontSize: 'clamp(0.75rem, 1.2vw, 1rem)' }}>
        {time.toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}
      </p>
    </div>
  );
});
LiveClock.displayName = 'LiveClock';

// ── ReadyCard ─────────────────────────────────────────
const ReadyCard = memo(({ order, isNew }) => (
  <div
    className="flex flex-col items-center justify-center rounded-2xl border-2 border-green-200 bg-white p-4 transition-all duration-500"
    style={{
      minHeight:  'clamp(120px, 14vw, 200px)',
      animation:  isNew ? 'cardEnter 0.5s ease-out forwards, readyPulse 1.5s ease-in-out 3' : undefined,
      boxShadow:  '0 2px 12px rgba(22,163,74,0.08)',
    }}
  >
    <div className="flex items-center justify-center rounded-full mb-2"
      style={{ background: 'rgba(22,163,74,0.12)', width: 'clamp(36px,4vw,56px)', height: 'clamp(36px,4vw,56px)' }}>
      <ShoppingBag style={{ color: '#16a34a', width: 'clamp(18px,2vw,28px)', height: 'clamp(18px,2vw,28px)' }} />
    </div>
    <p className="font-black text-green-600 leading-none tracking-tight"
      style={{ fontSize: 'clamp(2rem,5vw,4.5rem)' }}>
      {order.tokenNumber || order.referenceNo?.split('-').pop()}
    </p>
    <div className="flex items-center gap-1 mt-2">
      <MapPin style={{ color: '#16a34a', width: 'clamp(10px,1.2vw,14px)', height: 'clamp(10px,1.2vw,14px)' }} />
      <span className="font-bold uppercase tracking-widest text-gray-600"
        style={{ fontSize: 'clamp(0.55rem,0.9vw,0.8rem)' }}>
        COUNTER 1
      </span>
    </div>
  </div>
));
ReadyCard.displayName = 'ReadyCard';

// ── PreparingCard ─────────────────────────────────────
const PreparingCard = memo(({ order }) => (
  <div
    className="flex flex-col items-center justify-center rounded-2xl border-2 border-orange-200 bg-white p-4 transition-all duration-500"
    style={{ minHeight: 'clamp(100px,12vw,160px)', boxShadow: '0 2px 12px rgba(217,119,6,0.08)' }}
  >
    <div className="flex items-center justify-center rounded-full mb-2"
      style={{ background: 'rgba(217,119,6,0.12)', width: 'clamp(32px,3.5vw,48px)', height: 'clamp(32px,3.5vw,48px)' }}>
      <Timer style={{ color: '#d97706', width: 'clamp(16px,1.8vw,24px)', height: 'clamp(16px,1.8vw,24px)' }} />
    </div>
    <p className="font-black text-orange-500 leading-none tracking-tight"
      style={{ fontSize: 'clamp(1.6rem,4vw,3.5rem)' }}>
      {order.tokenNumber || order.referenceNo?.split('-').pop()}
    </p>
  </div>
));
PreparingCard.displayName = 'PreparingCard';

// ── SectionHeader ─────────────────────────────────────
const SectionHeader = memo(({ type, count, message }) => {
  const isReady = type === 'ready';
  return (
    <div className="flex items-center gap-3 px-5 py-4 rounded-2xl"
      style={{ background: isReady ? '#16a34a' : '#d97706', minHeight: 'clamp(56px,7vw,80px)' }}>
      <div className="flex items-center justify-center rounded-full shrink-0"
        style={{ background: 'rgba(255,255,255,0.2)', width: 'clamp(36px,4vw,52px)', height: 'clamp(36px,4vw,52px)' }}>
        {isReady
          ? <ShoppingBag style={{ color: '#fff', width: 'clamp(18px,2vw,26px)', height: 'clamp(18px,2vw,26px)' }} />
          : <Timer       style={{ color: '#fff', width: 'clamp(18px,2vw,26px)', height: 'clamp(18px,2vw,26px)' }} />
        }
      </div>
      <p className="font-black text-white tracking-wide"
        style={{ fontSize: 'clamp(1rem,2.2vw,1.75rem)' }}>
        {isReady ? 'READY TO COLLECT' : 'BEING PREPARED'}
      </p>
      <div className="w-px self-stretch mx-1" style={{ background: 'rgba(255,255,255,0.4)' }} />
      <p className="text-white flex-1" style={{ fontSize: 'clamp(0.75rem,1.2vw,1rem)', opacity: 0.9 }}>
        {message}
      </p>
      <div className="flex items-center gap-2 px-4 py-2 rounded-xl shrink-0"
        style={{ background: 'rgba(0,0,0,0.25)' }}>
        {isReady
          ? <ShoppingBag style={{ color: '#fff', width: 'clamp(14px,1.5vw,18px)', height: 'clamp(14px,1.5vw,18px)' }} />
          : <Timer       style={{ color: '#fff', width: 'clamp(14px,1.5vw,18px)', height: 'clamp(14px,1.5vw,18px)' }} />
        }
        <span className="font-black text-white" style={{ fontSize: 'clamp(0.85rem,1.5vw,1.1rem)' }}>
          {count} {count === 1 ? 'ORDER' : 'ORDERS'}
        </span>
      </div>
    </div>
  );
});
SectionHeader.displayName = 'SectionHeader';

// ── PaginationControls ────────────────────────────────
const PaginationControls = memo(({ page, totalPages, onPrev, onNext }) => {
  if (totalPages <= 1) return null;
  return (
    <div className="flex items-center gap-2">
      <button onClick={onPrev} disabled={page === 0}
        className="flex items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        style={{ width: 'clamp(28px,3vw,40px)', height: 'clamp(28px,3vw,40px)' }}>
        <ChevronLeft style={{ width: 'clamp(14px,1.5vw,20px)', height: 'clamp(14px,1.5vw,20px)' }} />
      </button>
      <span className="font-semibold text-gray-600" style={{ fontSize: 'clamp(0.75rem,1.2vw,1rem)' }}>
        {page + 1} / {totalPages}
      </span>
      <button onClick={onNext} disabled={page === totalPages - 1}
        className="flex items-center justify-center rounded-lg border border-gray-300 bg-white hover:bg-gray-50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
        style={{ width: 'clamp(28px,3vw,40px)', height: 'clamp(28px,3vw,40px)' }}>
        <ChevronRight style={{ width: 'clamp(14px,1.5vw,20px)', height: 'clamp(14px,1.5vw,20px)' }} />
      </button>
    </div>
  );
});
PaginationControls.displayName = 'PaginationControls';

// ── FooterTicker ──────────────────────────────────────
const FooterTicker = memo(({ isOnline }) => (
  <div className="flex items-center justify-between px-6 py-3 shrink-0"
    style={{ background: '#fff', borderTop: '2px solid #e5e7eb', minHeight: 'clamp(44px,5vw,60px)' }}>
    <div className="flex items-center gap-3">
      <div className="flex items-center justify-center rounded-full"
        style={{ background: '#fef3c7', width: 'clamp(28px,3vw,40px)', height: 'clamp(28px,3vw,40px)' }}>
        <Megaphone style={{ color: '#d97706', width: 'clamp(14px,1.5vw,20px)', height: 'clamp(14px,1.5vw,20px)' }} />
      </div>
      <div className="flex items-center gap-2">
        <span className="font-black text-gray-800" style={{ fontSize: 'clamp(0.75rem,1.2vw,1rem)' }}>
          THANK YOU!
        </span>
        <span className="text-gray-500" style={{ fontSize: 'clamp(0.7rem,1vw,0.9rem)' }}>
          We appreciate your order. Please have your token ready at the counter.
        </span>
      </div>
    </div>
    <div className="flex items-center gap-1.5">
      {isOnline
        ? <Wifi    style={{ color: '#16a34a', width: 'clamp(12px,1.2vw,16px)', height: 'clamp(12px,1.2vw,16px)' }} />
        : <WifiOff style={{ color: '#dc2626', width: 'clamp(12px,1.2vw,16px)', height: 'clamp(12px,1.2vw,16px)' }} />
      }
      <span style={{ fontSize: 'clamp(0.65rem,0.9vw,0.8rem)', color: isOnline ? '#16a34a' : '#dc2626', fontWeight: 600 }}>
        {isOnline ? 'LIVE' : 'OFFLINE'}
      </span>
    </div>
  </div>
));
FooterTicker.displayName = 'FooterTicker';

// ─────────────────────────────────────────────────────
// MAIN PAGE
// ─────────────────────────────────────────────────────
const TakeawayDisplayPage = () => {
  const { branchId: paramBranchId } = useParams();
  const currentUser                 = useSelector(selectCurrentUser);

  // ── Resolve branchId from URL param OR from logged-in user ──
  const branchId = paramBranchId
    || currentUser?.branch?._id
    || currentUser?.branch
    || null;

  const isPublic = !!paramBranchId; // public URL has branchId in path

  const [readyPage,     setReadyPage]    = useState(0);
  const [preparingPage, setPreparingPage]= useState(0);
  const [soundEnabled,  setSoundEnabled] = useState(true);
  const [isOnline,      setIsOnline]     = useState(navigator.onLine);
  const [newReadyIds,   setNewReadyIds]  = useState(new Set());
  const autoScrollRef                    = useRef(null);
  const announcedRef                     = useRef(new Set());

  // ── RTK Query — use public endpoint if no auth, protected if authed ──
  const publicQuery    = useGetPublicDisplayOrdersQuery(branchId, {
    skip:                     !isPublic || !branchId,
    pollingInterval:           15000,
    refetchOnFocus:            true,
    refetchOnMountOrArgChange: true,
  });

  const protectedQuery = useGetDisplayOrdersQuery(
    { branch: branchId },
    {
      skip:                     isPublic || !branchId,
      pollingInterval:           15000,
      refetchOnFocus:            true,
      refetchOnMountOrArgChange: true,
    }
  );

  const { data, isLoading, refetch } = isPublic ? publicQuery : protectedQuery;

  // ── Debug log ─────────────────────────────────────
  useEffect(() => {
    console.log('[TakeawayDisplay] branchId:', branchId, '| isPublic:', isPublic, '| data:', data);
  }, [branchId, isPublic, data]);

  const orders         = data?.data || {};
  const readyOrders    = orders.ready     || [];
  const preparingOrders= orders.preparing || [];
  const newOrders      = orders.new       || [];
  const beingPrepared  = [...newOrders, ...preparingOrders];

  const readyPages     = Math.ceil(readyOrders.length   / READY_CARDS_PER_PAGE);
  const prepPages      = Math.ceil(beingPrepared.length / PREPARING_CARDS_PER_PAGE);

  const readySlice     = readyOrders.slice(
    readyPage     * READY_CARDS_PER_PAGE,
    (readyPage    + 1) * READY_CARDS_PER_PAGE
  );
  const prepSlice      = beingPrepared.slice(
    preparingPage * PREPARING_CARDS_PER_PAGE,
    (preparingPage + 1) * PREPARING_CARDS_PER_PAGE
  );

  // ── Sound ─────────────────────────────────────────
  const playChime = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx  = new (window.AudioContext || window.webkitAudioContext)();
      const play = (freq, start, dur) => {
        const osc  = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        osc.frequency.value = freq; osc.type = 'sine';
        gain.gain.setValueAtTime(0.35, ctx.currentTime + start);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + start + dur);
        osc.start(ctx.currentTime + start);
        osc.stop(ctx.currentTime  + start + dur);
      };
      play(880, 0, 0.18); play(1100, 0.22, 0.18); play(1320, 0.44, 0.28);
    } catch { /* audio blocked */ }
  }, [soundEnabled]);

  const announce = useCallback((token) => {
    if (!soundEnabled || announcedRef.current.has(token)) return;
    announcedRef.current.add(token);
    if ('speechSynthesis' in window) {
      const u   = new SpeechSynthesisUtterance(`Token ${token.split('').join(' ')} is ready for collection`);
      u.lang    = 'en-US'; u.rate = 0.8; u.pitch = 1.1;
      window.speechSynthesis.speak(u);
    }
    setTimeout(() => announcedRef.current.delete(token), 30000);
  }, [soundEnabled]);

  // ── Socket handler ────────────────────────────────
  const handleOrderReady = useCallback((eventData) => {
    playChime();
    if (eventData.tokenNumber) announce(eventData.tokenNumber);
    setNewReadyIds((prev) => {
      const next = new Set(prev);
      next.add(eventData.orderId?.toString());
      return next;
    });
    setTimeout(() => {
      setNewReadyIds((prev) => {
        const next = new Set(prev); next.delete(eventData.orderId?.toString()); return next;
      });
    }, 4000);
    setReadyPage(0);
    refetch();
  }, [playChime, announce, refetch]);

  useTakeawayDisplaySocket(branchId, handleOrderReady);

  // ── Online/offline ────────────────────────────────
  useEffect(() => {
    const on  = () => { setIsOnline(true);  refetch(); };
    const off = () => setIsOnline(false);
    window.addEventListener('online',  on);
    window.addEventListener('offline', off);
    return () => { window.removeEventListener('online', on); window.removeEventListener('offline', off); };
  }, [refetch]);

  // ── Auto-scroll ───────────────────────────────────
  useEffect(() => {
    autoScrollRef.current = setInterval(() => {
      setReadyPage((p) => readyPages > 1 ? (p + 1) % readyPages : 0);
    }, AUTO_SCROLL_INTERVAL);
    return () => clearInterval(autoScrollRef.current);
  }, [readyPages]);

  // ── Fullscreen ────────────────────────────────────
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  };

  const isEmpty = readyOrders.length === 0 && beingPrepared.length === 0;

  // ── No branchId guard ─────────────────────────────
  if (!branchId) {
    return (
      <div className="flex flex-col items-center justify-center h-screen"
        style={{ background: '#f3f4f6' }}>
        <ShoppingBag size={64} className="text-green-400 mb-4" />
        <p className="text-xl font-bold text-gray-500">No branch configured</p>
        <p className="text-gray-400 mt-2 text-sm">
          Visit <code className="bg-gray-200 px-1 rounded">/display/YOUR_BRANCH_ID</code> or log in first
        </p>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @keyframes cardEnter   { from{opacity:0;transform:scale(0.85) translateY(12px)}to{opacity:1;transform:scale(1) translateY(0)} }
        @keyframes readyPulse  { 0%,100%{box-shadow:0 0 0 0 rgba(22,163,74,0.4)}50%{box-shadow:0 0 0 16px rgba(22,163,74,0)} }
        @keyframes fadeIn      { from{opacity:0}to{opacity:1} }
        * { box-sizing: border-box; }
        body { margin: 0; overflow: hidden; }
      `}</style>

      <div className="flex flex-col"
        style={{ height: '100vh', width: '100vw', background: '#f3f4f6', overflow: 'hidden', fontFamily: "'Inter',system-ui,sans-serif" }}>

        {/* ── HEADER ─────────────────────────────────── */}
        <header className="flex items-center justify-between shrink-0 relative"
          style={{ background: '#fff', borderBottom: '3px solid #e5e7eb', padding: 'clamp(10px,1.5vw,20px) clamp(16px,3vw,40px)', minHeight: 'clamp(60px,8vw,96px)' }}>

          {/* Left — Logo */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center rounded-xl shrink-0"
              style={{ background: '#16a34a', width: 'clamp(40px,5vw,64px)', height: 'clamp(40px,5vw,64px)' }}>
              <ShoppingBag style={{ color: '#fff', width: 'clamp(20px,2.5vw,32px)', height: 'clamp(20px,2.5vw,32px)' }} />
            </div>
            <div>
              <p className="font-black text-gray-800 leading-none" style={{ fontSize: 'clamp(0.9rem,2vw,1.6rem)' }}>
                RESTO POS
              </p>
              <p className="font-medium text-gray-400 uppercase tracking-widest" style={{ fontSize: 'clamp(0.55rem,0.9vw,0.75rem)', marginTop: 2 }}>
                RESTAURANT
              </p>
            </div>
          </div>

          {/* Center — Title */}
          <div className="flex items-center gap-3 absolute left-1/2 -translate-x-1/2">
            <ShoppingBag style={{ color: '#16a34a', width: 'clamp(20px,2.5vw,32px)', height: 'clamp(20px,2.5vw,32px)' }} />
            <p className="font-black text-gray-800 tracking-wide" style={{ fontSize: 'clamp(1.1rem,2.8vw,2.2rem)' }}>
              TAKEAWAY ORDERS
            </p>
          </div>

          {/* Right — Clock + controls */}
          <div className="flex items-center gap-3">
            <LiveClock />
            <div className="flex items-center gap-1.5 ml-2">
              <button onClick={() => setSoundEnabled((v) => !v)}
                className="flex items-center justify-center rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors"
                style={{ width: 'clamp(28px,3vw,40px)', height: 'clamp(28px,3vw,40px)' }}>
                {soundEnabled
                  ? <Volume2 style={{ color: '#16a34a', width: 'clamp(12px,1.3vw,18px)', height: 'clamp(12px,1.3vw,18px)' }} />
                  : <VolumeX style={{ color: '#9ca3af', width: 'clamp(12px,1.3vw,18px)', height: 'clamp(12px,1.3vw,18px)' }} />
                }
              </button>
              <button onClick={toggleFullscreen}
                className="flex items-center justify-center rounded-lg border border-gray-200 bg-gray-50 hover:bg-gray-100 transition-colors"
                style={{ width: 'clamp(28px,3vw,40px)', height: 'clamp(28px,3vw,40px)' }}>
                <Maximize2 style={{ color: '#6b7280', width: 'clamp(12px,1.3vw,18px)', height: 'clamp(12px,1.3vw,18px)' }} />
              </button>
            </div>
          </div>
        </header>

        {/* ── MAIN CONTENT ────────────────────────────── */}
        <main className="flex-1 overflow-hidden flex flex-col"
          style={{ padding: 'clamp(10px,1.5vw,20px) clamp(12px,2vw,28px)', gap: 'clamp(10px,1.5vw,18px)' }}>

          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="flex flex-col items-center gap-4">
                <div className="w-16 h-16 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
                <p className="text-gray-500 font-medium">Loading orders…</p>
              </div>
            </div>

          ) : isEmpty ? (
            <div className="flex-1 flex flex-col items-center justify-center gap-6">
              <div className="flex items-center justify-center rounded-full"
                style={{ background: '#dcfce7', width: 'clamp(80px,12vw,160px)', height: 'clamp(80px,12vw,160px)' }}>
                <ShoppingBag style={{ color: '#16a34a', width: 'clamp(40px,6vw,80px)', height: 'clamp(40px,6vw,80px)' }} />
              </div>
              <div className="text-center">
                <p className="font-black text-gray-400" style={{ fontSize: 'clamp(1.2rem,3vw,2.5rem)' }}>
                  No Active Orders
                </p>
                <p className="text-gray-400 mt-2" style={{ fontSize: 'clamp(0.8rem,1.5vw,1.2rem)' }}>
                  Takeaway orders will appear here automatically
                </p>
              </div>
            </div>

          ) : (
            <>
              {/* ── SECTION 1: READY TO COLLECT ──────── */}
              <section className="flex flex-col" style={{ gap: 'clamp(8px,1.2vw,14px)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <SectionHeader type="ready" count={readyOrders.length}
                      message="Please collect your order from the counter" />
                  </div>
                  {readyPages > 1 && (
                    <div className="ml-3 shrink-0">
                      <PaginationControls page={readyPage} totalPages={readyPages}
                        onPrev={() => setReadyPage((p) => Math.max(0, p - 1))}
                        onNext={() => setReadyPage((p) => Math.min(readyPages - 1, p + 1))} />
                    </div>
                  )}
                </div>

                {readyOrders.length === 0 ? (
                  <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-green-200"
                    style={{ minHeight: 'clamp(80px,10vw,130px)', background: 'rgba(220,252,231,0.4)' }}>
                    <p className="font-semibold text-green-400" style={{ fontSize: 'clamp(0.8rem,1.3vw,1.1rem)' }}>
                      No orders ready yet
                    </p>
                  </div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(clamp(130px,14vw,200px),1fr))',
                    gap: 'clamp(8px,1.2vw,16px)',
                    animation: 'fadeIn 0.3s ease-out',
                  }}>
                    {readySlice.map((order) => (
                      <ReadyCard key={order._id} order={order} isNew={newReadyIds.has(order._id?.toString())} />
                    ))}
                  </div>
                )}
              </section>

              {/* ── SECTION 2: BEING PREPARED ─────────── */}
              <section className="flex flex-col" style={{ gap: 'clamp(8px,1.2vw,14px)' }}>
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <SectionHeader type="preparing" count={beingPrepared.length}
                      message="Thank you for your patience" />
                  </div>
                  {prepPages > 1 && (
                    <div className="ml-3 shrink-0">
                      <PaginationControls page={preparingPage} totalPages={prepPages}
                        onPrev={() => setPreparingPage((p) => Math.max(0, p - 1))}
                        onNext={() => setPreparingPage((p) => Math.min(prepPages - 1, p + 1))} />
                    </div>
                  )}
                </div>

                {beingPrepared.length === 0 ? (
                  <div className="flex items-center justify-center rounded-2xl border-2 border-dashed border-orange-200"
                    style={{ minHeight: 'clamp(70px,8vw,110px)', background: 'rgba(255,237,213,0.4)' }}>
                    <p className="font-semibold text-orange-300" style={{ fontSize: 'clamp(0.8rem,1.3vw,1.1rem)' }}>
                      No orders being prepared
                    </p>
                  </div>
                ) : (
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${Math.min(prepSlice.length, PREPARING_CARDS_PER_PAGE)}, 1fr)`,
                    gap: 'clamp(8px,1.2vw,16px)',
                    animation: 'fadeIn 0.3s ease-out',
                  }}>
                    {prepSlice.map((order) => (
                      <PreparingCard key={order._id} order={order} />
                    ))}
                  </div>
                )}
              </section>
            </>
          )}
        </main>

        {/* ── FOOTER ─────────────────────────────────── */}
        <FooterTicker isOnline={isOnline} />
      </div>
    </>
  );
};

export default TakeawayDisplayPage;
