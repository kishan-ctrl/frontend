import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { setOrderType } from '../features/pos/posSlice';

export const usePOSKeyboard = ({ onPay, onHold, onClear, onFocusSearch }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const handler = (e) => {
      // Ignore if typing in an input
      if (['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName)) return;

      switch (e.key) {
        case 'F1': e.preventDefault(); dispatch(setOrderType('dine_in'));   break;
        case 'F2': e.preventDefault(); dispatch(setOrderType('take_away')); break;
        case 'F3': e.preventDefault(); dispatch(setOrderType('pickup'));    break;
        case 'F4': e.preventDefault(); onFocusSearch?.();                   break;
        case 'F5': e.preventDefault(); onPay?.();                           break;
        case 'F6': e.preventDefault(); onHold?.();                          break;
        case 'F7': e.preventDefault(); onClear?.();                         break;
        default: break;
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [dispatch, onPay, onHold, onClear, onFocusSearch]);
};