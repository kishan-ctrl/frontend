import { useState }                from 'react';
import { X, ArrowDownCircle,
         ArrowUpCircle, Loader2 }  from 'lucide-react';
import { useAddCashMovementMutation } from '../../features/pos-session/sessions/sessionsApi';
import { useSelector }             from 'react-redux';
import { selectActiveSession }     from '../../features/pos-session/sessions/sessionSlice';
import toast                       from 'react-hot-toast';
import { clsx }                    from 'clsx';

const REASONS_IN  = ['Float top-up','Change float','Petty cash received','Other'];
const REASONS_OUT = ['Petty cash payment','Safe drop','Expense','Other'];
const QUICK       = [10, 20, 50, 100, 200, 500];

const CashMovementModal = ({ open, onClose }) => {
  const session   = useSelector(selectActiveSession);
  const [dir,     setDir]     = useState('in');
  const [amount,  setAmount]  = useState('');
  const [reason,  setReason]  = useState('');
  const [note,    setNote]    = useState('');

  const [addMovement, { isLoading }] = useAddCashMovementMutation();

  const handleSubmit = async () => {
    if (!amount || parseFloat(amount) <= 0) return toast.error('Enter a valid amount');
    if (!reason) return toast.error('Select a reason');

    try {
      await addMovement({
        sessionId:  session._id,
        direction:  dir,
        amount:     parseFloat(amount),
        reasonNote: `${reason}${note ? ` — ${note}` : ''}`,
        type:       dir === 'in' ? 'manual_in' : 'manual_out',
      }).unwrap();
      toast.success(`Cash ${dir === 'in' ? 'added' : 'removed'} — RS ${parseFloat(amount).toFixed(2)}`);
      setAmount('');
      setReason('');
      setNote('');
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed');
    }
  };

  if (!open) return null;

  const reasons = dir === 'in' ? REASONS_IN : REASONS_OUT;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-sm bg-[#1e2235] border border-[#3d4270] rounded-2xl shadow-2xl animate-slide-up">

        <div className="flex items-center justify-between px-5 py-4 border-b border-[#2d3154]">
          <h2 className="font-bold text-white text-sm">Cash Movement</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-400">
            <X size={15} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* Direction toggle */}
          <div className="grid grid-cols-2 gap-2">
            {[
              { key: 'in',  label: 'Cash In',  icon: ArrowDownCircle, color: 'green'  },
              { key: 'out', label: 'Cash Out', icon: ArrowUpCircle,   color: 'red'    },
            ].map(({ key, label, icon: Icon, color }) => (
              <button
                key={key}
                onClick={() => { setDir(key); setReason(''); }}
                className={clsx(
                  'flex items-center justify-center gap-2 py-3 rounded-xl border-2 text-sm font-medium transition-all',
                  dir === key
                    ? color === 'green'
                      ? 'border-green-500 bg-green-500/20 text-green-300'
                      : 'border-red-500 bg-red-500/20 text-red-300'
                    : 'border-[#3d4270] text-gray-500 hover:border-[#5d6290]'
                )}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          {/* Amount */}
          <div className="bg-[#0f1120] rounded-xl p-4 text-center border border-[#2d3154]">
            <p className="text-xs text-gray-500 mb-1">Amount (RS)</p>
            <div className="flex items-center justify-center gap-2">
              <span className="text-lg text-orange-400 font-bold">RS</span>
              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                step="0.01"
                min="0"
                autoFocus
                className="text-2xl font-bold text-white bg-transparent border-none outline-none w-28 text-center"
                placeholder="0.00"
              />
            </div>
          </div>

          {/* Quick amounts */}
          <div className="grid grid-cols-3 gap-1.5">
            {QUICK.map((q) => (
              <button
                key={q}
                onClick={() => setAmount(String(q))}
                className={clsx(
                  'py-1.5 rounded-lg text-xs font-medium border transition-colors',
                  parseFloat(amount) === q
                    ? 'bg-orange-500 text-white border-orange-500'
                    : 'bg-[#2d3154] text-gray-400 border-[#3d4270] hover:border-orange-400/50'
                )}
              >
                {q}
              </button>
            ))}
          </div>

          {/* Reason */}
          <div>
            <label className="text-xs text-gray-400 mb-1.5 block">Reason *</label>
            <div className="grid grid-cols-2 gap-1.5">
              {reasons.map((r) => (
                <button
                  key={r}
                  onClick={() => setReason(r)}
                  className={clsx(
                    'py-2 px-3 rounded-lg text-xs text-left border transition-colors',
                    reason === r
                      ? 'border-orange-500 bg-orange-500/10 text-orange-300'
                      : 'border-[#3d4270] text-gray-500 hover:border-[#5d6290] hover:text-gray-300'
                  )}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Note */}
          <input
            type="text"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Additional note (optional)..."
            className="w-full bg-[#2d3154] border border-[#3d4270] rounded-lg px-3 py-2 text-xs text-gray-200 placeholder-gray-600 focus:outline-none focus:border-orange-500"
          />

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={isLoading || !amount || !reason}
            className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2"
          >
            {isLoading
              ? <><Loader2 size={14} className="animate-spin" /> Processing…</>
              : `Record ${dir === 'in' ? 'Cash In' : 'Cash Out'}`
            }
          </button>
        </div>
      </div>
    </div>
  );
};

export default CashMovementModal;