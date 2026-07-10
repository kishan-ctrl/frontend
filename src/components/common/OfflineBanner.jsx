import { useSelector } from 'react-redux';
import { WifiOff, RefreshCw } from 'lucide-react';

const OfflineBanner = () => {
  const { isOnline, pendingOrders, syncStatus } = useSelector((s) => s.offline);

  if (isOnline && !pendingOrders.length) return null;

  return (
    <div className={`fixed top-0 left-0 right-0 z-[100] py-2 px-4 text-center text-sm font-medium flex items-center justify-center gap-2 ${
      isOnline ? 'bg-yellow-500 text-white' : 'bg-red-600 text-white'
    }`}>
      {isOnline ? (
        <>
          <RefreshCw size={14} className={syncStatus === 'syncing' ? 'animate-spin' : ''} />
          {syncStatus === 'syncing'
            ? `Syncing ${pendingOrders.length} order(s)...`
            : `${pendingOrders.length} order(s) pending sync`}
        </>
      ) : (
        <>
          <WifiOff size={14} />
          You are offline — orders will sync when connection is restored
        </>
      )}
    </div>
  );
};

export default OfflineBanner;