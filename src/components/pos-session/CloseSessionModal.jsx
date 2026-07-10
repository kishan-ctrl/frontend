import { useState }                  from 'react';
import { useDispatch, useSelector }  from 'react-redux';
import { X, AlertTriangle, Check,
         DollarSign, Loader2 }       from 'lucide-react';
import { useCloseSessionMutation }   from '../../features/pos-session/sessions/sessionsApi';
import { clearSession,
         selectActiveSession }       from '../../features/pos-session/sessions/sessionSlice';
import toast                         from 'react-hot-toast';
import { clsx }                      from 'clsx';

const QUICK_AMOUNTS = [0, 100, 200, 500, 1000, 2000];

const CloseSessionModal = ({ open, onClose, onClosed }) => {
  const dispatch        = useDispatch();
  const activeSession   = useSelector(selectActiveSession);
  const [closing,       setCloBalance] = useState('');
  const [step,          setStep]       = useState(1);

  const [closeSession, { isLoading }] = useCloseSessionMutation();

  const expectedBalance = activeSession?.summary?.cashRevenue || 0;
  const closingAmt      = parseFloat(closing) || 0;
  const variance        = closingAmt - (activeSession?.openingBalance || 0) - expectedBalance;

  const handleClose = async () => {
    try {
      const res = await closeSession({
        id:             activeSession._id,
        closingBalance: closingAmt,
      }).unwrap();

      dispatch(clearSession());
      toast.success('Session closed successfully');
      onClosed?.(res.data.session);
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to close session');
    }
  };

  if (!open || !activeSession) return null;

  const summary = activeSession.summary || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#1e2235] border border-[#3d4270] rounded-2xl shadow-2xl animate-slide-up overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2d3154]">
          <h2 className="font-bold text-white">Close POS Session</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-400">
            <X size={16} />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {step === 1 && (
            <>
              {/* Session summary */}
              <div className="bg-[#0f1120] rounded-xl p-4 space-y-3">
                <p className="text-xs text-gray-500 font-medium uppercase tracking-wider mb-3">
                  Session Summary
                </p>
                {[
                  { label: 'Register',        value: activeSession.register?.name },
                  { label: 'Opening balance', value: `RS ${(activeSession.openingBalance||0).toFixed(2)}`, accent: false },
                  { label: 'Cash sales',      value: `RS ${(summary.cashRevenue||0).toFixed(2)}`, accent: true },
                  { label: 'Card sales',      value: `RS ${(summary.cardRevenue||0).toFixed(2)}` },
                  { label: 'Total revenue',   value: `RS ${(summary.totalRevenue||0).toFixed(2)}`, bold: true },
                  { label: 'Total orders',    value: summary.totalOrders || 0 },
                ].map(({ label, value, accent, bold }) => (
                  <div key={label} className="flex justify-between">
                    <span className="text-xs text-gray-500">{label}</span>
                    <span className={clsx(
                      'text-xs font-medium',
                      bold   ? 'text-white font-bold' :
                      accent ? 'text-green-400'       : 'text-gray-300'
                    )}>
                      {value}
                    </span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => setStep(2)}
                className="w-full py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl font-semibold text-sm transition-colors"
              >
                Enter Closing Balance →
              </button>
            </>
          )}

          {step === 2 && (
            <>
              {/* Closing balance input */}
              <div className="bg-[#0f1120] rounded-2xl p-5 text-center border border-[#2d3154]">
                <p className="text-xs text-gray-500 mb-2">Closing Cash Balance</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-xl text-orange-400 font-bold">RS</span>
                  <input
                    type="number"
                    value={closing}
                    onChange={(e) => setCloBalance(e.target.value)}
                    step="0.01"
                    min="0"
                    autoFocus
                    className="text-3xl font-bold text-white bg-transparent border-none outline-none w-36 text-center"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {QUICK_AMOUNTS.map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setCloBalance(String(amt))}
                    className={clsx(
                      'py-2 rounded-lg text-xs font-medium border transition-colors',
                      closingAmt === amt
                        ? 'bg-orange-500 text-white border-orange-500'
                        : 'bg-[#2d3154] text-gray-400 border-[#3d4270] hover:border-orange-400'
                    )}
                  >
                    {amt === 0 ? 'Empty' : amt}
                  </button>
                ))}
              </div>

              {/* Variance indicator */}
              {closing !== '' && (
                <div className={clsx(
                  'flex items-center gap-3 p-3 rounded-xl border',
                  Math.abs(variance) < 1
                    ? 'bg-green-500/10 border-green-500/30'
                    : 'bg-amber-500/10 border-amber-500/30'
                )}>
                  {Math.abs(variance) < 1
                    ? <Check size={16} className="text-green-400 shrink-0" />
                    : <AlertTriangle size={16} className="text-amber-400 shrink-0" />}
                  <div>
                    <p className={clsx(
                      'text-xs font-medium',
                      Math.abs(variance) < 1 ? 'text-green-300' : 'text-amber-300'
                    )}>
                      {Math.abs(variance) < 1
                        ? 'Balanced — no variance'
                        : `Variance: RS ${variance.toFixed(2)}`}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Expected: RS {((activeSession.openingBalance||0) + (summary.cashRevenue||0)).toFixed(2)}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 rounded-xl border border-[#3d4270] text-gray-400 hover:bg-[#2d3154] text-sm"
                >
                  Back
                </button>
                <button
                  onClick={handleClose}
                  disabled={isLoading || closing === ''}
                  className="flex-1 py-3 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading
                    ? <><Loader2 size={14} className="animate-spin" /> Closing…</>
                    : '🔒 Close Session'
                  }
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CloseSessionModal;