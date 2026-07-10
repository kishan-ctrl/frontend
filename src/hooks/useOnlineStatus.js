import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setOnline }    from '../features/offline/offlineSlice';
import { syncOfflineOrders } from '../offline/syncManager';

export const useOnlineStatus = () => {
  const dispatch = useDispatch();

  useEffect(() => {
    const handleOnline = () => {
      dispatch(setOnline(true));
      syncOfflineOrders(dispatch);
    };
    const handleOffline = () => dispatch(setOnline(false));

    window.addEventListener('online',  handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online',  handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [dispatch]);
};