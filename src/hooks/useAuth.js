import { useSelector, useDispatch } from 'react-redux';
import { selectCurrentUser, selectIsAuth, selectUserRole, logout } from '../features/auth/authSlice';
import { useLogoutMutation } from '../features/auth/authApi';
import { disconnectSocket } from '../services/socketClient';

export const useAuth = () => {
  const dispatch      = useDispatch();
  const user          = useSelector(selectCurrentUser);
  const isAuth        = useSelector(selectIsAuth);
  const roleType      = useSelector(selectUserRole);
  const [logoutApi]   = useLogoutMutation();

  const handleLogout = async () => {
    try { await logoutApi().unwrap(); } catch {}
    disconnectSocket();
    dispatch(logout());
  };

  const hasRole    = (...roles)  => roles.includes(roleType);
  const isSuperAdmin = () => roleType === 'super_admin';
  const isAdmin      = () => ['super_admin','admin'].includes(roleType);
  const isManager    = () => ['super_admin','admin','manager'].includes(roleType);

  return { user, isAuth, roleType, handleLogout, hasRole, isSuperAdmin, isAdmin, isManager };
};