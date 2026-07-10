import { useState }                  from 'react';
import { useSelector, useDispatch }  from 'react-redux';
import { Wifi, WifiOff, RefreshCw,
         LogOut, ChevronDown,
         DollarSign, ClipboardList,
         Bell, User }                from 'lucide-react';
import SessionTimer                  from '../pos-session/SessionTimer';
import CloseSessionModal             from '../pos-session/CloseSessionModal';
import { selectActiveSession,
         selectSessionOpenedAt }     from '../../features/pos-session/sessions/sessionSlice';
import { selectCurrentUser }         from '../../features/auth/authSlice';
import { useNavigate }               from 'react-router-dom';
import { clsx }                      from 'clsx';

const POSTopBar = ({ onOrdersClick, onCashMovement, orderCount = 0 }) => {
  const navigate      = useNavigate();
  const user          = useSelector(selectCurrentUser);
  const session       = useSelector(selectActiveSession);
  const openedAt      = useSelector(selectSessionOpenedAt);
  const { isOnline, pendingOrders, syncStatus } = useSelector((s) => s.offline);
  const [showClose,   setShowClose]   = useState(false);
  const [showUserMenu,setShowUserMenu]= useState(false);

  return (
    <>
      <header className="h-14 bg-[#1e2235] border-b border-[#2d3154] flex items-center px-4 gap-3 shrink-0 z-30">

        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 bg-orange-500 rounded-lg flex items-center justify-center text-white font-bold text-xs">
            POS
          </div>
          <span className="text-white font-bold text-sm hidden sm:block">RestoPOS</span>
        </div>

        <div className="w-px h-6 bg-[#2d3154]" />

        {/* Branch & Register */}
        <div className="hidden md:flex flex-col leading-none">
          <span className="text-xs font-semibold text-white">{user?.branch?.name || 'Branch'}</span>
          <span className="text-xs text-gray-500 mt-0.5">{session?.register?.name || session?.register?.code || 'Register'}</span>
        </div>

        <div className="w-px h-6 bg-[#2d3154] hidden md:block" />

        {/* Session timer */}
        <SessionTimer openedAt={openedAt} className="hidden sm:flex" />

        {/* Spacer */}
        <div className="flex-1" />

        {/* Pending orders badge */}
        {orderCount > 0 && (
          <button
            onClick={onOrdersClick}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500/20 border border-orange-500/40 rounded-lg text-xs font-medium text-orange-300 hover:bg-orange-500/30 transition-colors"
          >
            <ClipboardList size={13} />
            {orderCount} active
          </button>
        )}

        {/* Cash movement */}
        <button
          onClick={onCashMovement}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2d3154] hover:bg-[#3d4270] rounded-lg text-xs font-medium text-gray-300 transition-colors"
        >
          <DollarSign size={13} />
          <span className="hidden sm:block">Cash</span>
        </button>

        {/* Online/offline + sync */}
        <div className={clsx(
          'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium',
          isOnline
            ? 'bg-green-500/10 text-green-400'
            : 'bg-red-500/10 text-red-400'
        )}>
          {isOnline ? <Wifi size={13} /> : <WifiOff size={13} />}
          {syncStatus === 'syncing' && (
            <RefreshCw size={11} className="animate-spin ml-0.5" />
          )}
          {!isOnline && pendingOrders?.length > 0 && (
            <span>{pendingOrders.length}</span>
          )}
        </div>

        {/* User menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu((v) => !v)}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#2d3154] hover:bg-[#3d4270] rounded-lg transition-colors"
          >
            <div className="w-6 h-6 bg-orange-500/30 rounded-full flex items-center justify-center">
              <User size={12} className="text-orange-400" />
            </div>
            <span className="text-xs text-gray-300 hidden sm:block max-w-24 truncate">{user?.name}</span>
            <ChevronDown size={12} className="text-gray-500" />
          </button>

          {showUserMenu && (
            <div className="absolute right-0 top-full mt-1 w-52 bg-[#1e2235] border border-[#3d4270] rounded-xl shadow-xl z-50 py-1 animate-slide-down">
              <div className="px-4 py-3 border-b border-[#2d3154]">
                <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                <p className="text-xs text-gray-500 mt-0.5">{user?.email}</p>
              </div>
              <button
                onClick={() => { setShowClose(true); setShowUserMenu(false); }}
                className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
              >
                <LogOut size={14} />
                Close Session
              </button>
            </div>
          )}
        </div>
      </header>

      <CloseSessionModal
        open={showClose}
        onClose={() => setShowClose(false)}
        onClosed={() => navigate('/dashboard')}
      />
    </>
  );
};

export default POSTopBar;