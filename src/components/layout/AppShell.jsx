import { useEffect }         from 'react';
import { Outlet }            from 'react-router-dom';
import { useSelector }       from 'react-redux';
import Sidebar               from './Sidebar';
import Header                from './Header';
import OfflineBanner         from '../common/OfflineBanner';
import { useOnlineStatus }   from '../../hooks/useOnlineStatus';
import { connectSocket }     from '../../services/socketClient';
import { useAuth }           from '../../hooks/useAuth';

const AppShell = () => {
  const { isAuth } = useAuth();
  const sidebarOpen = useSelector((s) => s.ui.sidebarOpen);
  useOnlineStatus();

  useEffect(() => {
    if (isAuth) connectSocket();
  }, [isAuth]);

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <OfflineBanner />
      <Sidebar />
      <div className={`flex flex-col flex-1 overflow-hidden transition-all duration-300 ${sidebarOpen ? 'ml-64' : 'ml-16'}`}>
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppShell;