import { useDispatch, useSelector } from 'react-redux';
import { Package, ShoppingBag, Utensils } from 'lucide-react';
import { clsx } from 'clsx';
import {
  selectOrderType,
  setOrderType,
} from '../../features/pos/posSlice';

const ORDER_TYPES = [
  { value: 'take_away', label: 'Take Away', icon: ShoppingBag },
  { value: 'pickup', label: 'Pickup', icon: Package },
];

const OrderTypeBar = () => {
  const dispatch = useDispatch();
  const orderType = useSelector(selectOrderType);

  return (
    <div className="h-14 bg-white border-b border-gray-100 px-4 flex items-center gap-2 shrink-0">
      <div className="inline-flex items-center gap-1 rounded-lg bg-gray-100 p-1">
        {ORDER_TYPES.map(({ value, label, icon: Icon }) => {
          const active = orderType === value;

          return (
            <button
              key={value}
              type="button"
              onClick={() => dispatch(setOrderType(value))}
              aria-pressed={active}
              className={clsx(
                'h-9 px-3 rounded-md inline-flex items-center gap-2 text-xs font-semibold transition-colors',
                active
                  ? 'bg-white text-primary-700 shadow-sm'
                  : 'text-gray-500 hover:text-gray-900 hover:bg-white/60'
              )}
            >
              <Icon size={15} />
              <span>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default OrderTypeBar;
