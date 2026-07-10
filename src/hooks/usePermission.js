import { useSelector } from 'react-redux';
import { selectCurrentUser } from '../features/auth/authSlice';

const ROLE_PERMISSIONS = {
  super_admin: ['*'],
  admin:       ['dashboard','orders','menu','pos','sessions','cash','seating','inventory','promotions','users','branches','reports','roles','sessions','display'],
  manager:     ['dashboard','orders','payments','pos','sessions','cash','seating','inventory','promotions','sessions'],
  cashier:     ['pos','orders','payments','cash','sessions'],
  kitchen:     ['kitchen'],
  waiter:      ['orders','seating','pos'],
};

export const usePermission = () => {
  const user = useSelector(selectCurrentUser);
  const roleType = user?.role?.roleType;

  const can = (module) => {
    if (!roleType) return false;
    const perms = ROLE_PERMISSIONS[roleType] || [];
    return perms.includes('*') || perms.includes(module);
  };

  return { can, roleType };
};