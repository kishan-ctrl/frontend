import { Search, RefreshCw, LayoutGrid, List, Wifi, WifiOff } from 'lucide-react';
import { useSelector } from 'react-redux';
import { clsx }        from 'clsx';

const KitchenHeader = ({
  typeFilter, onTypeFilter, typeFilters,
  searchRef,  onSearch,
  viewMode,   onViewMode,
  isFetching, totalOrders,
}) => {
  const isOnline = useSelector((s) => s.offline.isOnline);

  return (
    <header className="bg-gray-900 border-b border-gray-800 px-4 py-3 shrink-0">
      <div className="flex items-center gap-4 flex-wrap">
        {/* Brand */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center text-lg">
            👨‍🍳
          </div>
          <div>
            <p className="text-sm font-bold text-white leading-none">Kitchen Display</p>
            <p className="text-xs text-gray-500 leading-none mt-0.5">{totalOrders} active orders</p>
          </div>
        </div>

        {/* Type filters */}
        <div className="flex gap-1.5">
          {typeFilters.map(({ key, label }) => (
            <button
              key={key}
              onClick={() => onTypeFilter(key)}
              className={clsx(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                typeFilter === key
                  ? 'bg-orange-500 text-white'
                  : 'bg-gray-800 text-gray-400 hover:bg-gray-700 hover:text-gray-200'
              )}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchRef}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Search order #..."
            className="w-full bg-gray-800 border border-gray-700 rounded-lg pl-8 pr-3 py-1.5 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-orange-500"
          />
        </div>

        <div className="ml-auto flex items-center gap-2">
          {/* Online indicator */}
          <div className={clsx(
            'flex items-center gap-1.5 px-2 py-1 rounded-full text-xs',
            isOnline ? 'bg-green-900/50 text-green-400' : 'bg-red-900/50 text-red-400'
          )}>
            {isOnline ? <Wifi size={12} /> : <WifiOff size={12} />}
            {isOnline ? 'Live' : 'Offline'}
          </div>

          {/* Fetching indicator */}
          {isFetching && (
            <RefreshCw size={14} className="text-orange-400 animate-spin" />
          )}

          {/* View mode */}
          <div className="flex bg-gray-800 rounded-lg p-0.5">
            <button
              onClick={() => onViewMode('kanban')}
              className={clsx('p-1.5 rounded-md transition-colors', viewMode === 'kanban' ? 'bg-gray-600 text-white' : 'text-gray-500 hover:text-gray-300')}
            >
              <LayoutGrid size={14} />
            </button>
            <button
              onClick={() => onViewMode('list')}
              className={clsx('p-1.5 rounded-md transition-colors', viewMode === 'list' ? 'bg-gray-600 text-white' : 'text-gray-500 hover:text-gray-300')}
            >
              <List size={14} />
            </button>
          </div>

          {/* Clock */}
          <KitchenClock />
        </div>
      </div>
    </header>
  );
};

const KitchenClock = () => {
  const [time, setTime] = React.useState(new Date());
  React.useEffect(() => {
    const id = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <div className="text-right">
      <p className="text-sm font-mono font-bold text-white">
        {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
      </p>
      <p className="text-xs text-gray-500">
        {time.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric', month: 'short' })}
      </p>
    </div>
  );
};

// Need React for the clock component
import React from 'react';

export default KitchenHeader;