import { Bell, Sun, Moon, LogOut, User }  from 'lucide-react';
import { useDispatch, useSelector }        from 'react-redux';
import { toggleDarkMode }                  from '../../features/ui/uiSlice';
import { useAuth }                         from '../../hooks/useAuth';

const Header = () => {
  const dispatch   = useDispatch();
  const darkMode   = useSelector((s) => s.ui.darkMode);
  const { user, handleLogout, roleType } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
      <div>
        <p className="text-sm text-gray-500 capitalize">{roleType?.replace('_', ' ')}</p>
        <p className="text-xs text-gray-400">{user?.branch?.name || 'All Branches'}</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => dispatch(toggleDarkMode())}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500"
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 relative">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        <div className="flex items-center gap-2 pl-3 border-l border-gray-200">
          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
            <User size={15} className="text-primary-600" />
          </div>
          {<div className="hidden sm:block">
            <p className="text-sm font-medium text-gray-800 leading-none">{user?.name}</p>
            <p className="text-xs text-gray-400 mt-0.5">{user?.email}</p>
          </div>}
          <button
            onClick={handleLogout}
            className="ml-2 p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
            title="Logout"
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </header>
  );
};

export default Header;