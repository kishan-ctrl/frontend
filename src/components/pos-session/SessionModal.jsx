import { useState, useEffect }        from 'react';
import { useDispatch, useSelector }   from 'react-redux';
import { useForm }                    from 'react-hook-form';
import { zodResolver }                from '@hookform/resolvers/zod';
import { z }                          from 'zod';
import { Lock, DollarSign, Monitor,
         Loader2, AlertCircle,
         ChevronDown }                from 'lucide-react';
import { useOpenSessionMutation,
         useGetCurrentSessionQuery }  from '../../features/pos-session/sessions/sessionsApi';
import { useGetRegistersQuery }       from '../../features/pos-session/registers/registersApi';
import { setActiveSession }           from '../../features/pos-session/sessions/sessionSlice';
import { selectCurrentUser }          from '../../features/auth/authSlice';
import toast                          from 'react-hot-toast';
import { clsx }                       from 'clsx';

const schema = z.object({
  registerId:     z.string().min(1, 'Select a register'),
  openingBalance: z.coerce.number().min(0, 'Balance must be 0 or more'),
});

const QUICK_AMOUNTS = [0, 100, 200, 500, 1000, 2000];

const SessionModal = ({ onSessionOpened }) => {
  const dispatch = useDispatch();
  const user     = useSelector(selectCurrentUser);
  const [step,   setStep]   = useState(1); // 1=select register, 2=opening balance

  const { data: registersData, isLoading: regLoading } = useGetRegistersQuery(
    { isActive: true, branch: user?.branch?._id || undefined },
    { skip: !user }
  );
  const registers = registersData?.data?.registers || [];

  const [openSession, { isLoading }] = useOpenSessionMutation();

  const {
    register, handleSubmit, watch, setValue,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { registerId: '', openingBalance: 0 },
  });

  const selectedRegId = watch('registerId');
  const selectedReg   = registers.find((r) => r._id === selectedRegId);
  const balanceVal    = watch('openingBalance');

  const onSubmit = async (data) => {
    try {
      const res = await openSession({
        registerId:     data.registerId,
        openingBalance: data.openingBalance,
        branch:         user?.branch?._id,
      }).unwrap();

      dispatch(setActiveSession(res.data.session));
      toast.success('Session opened — good shift!');
      onSessionOpened?.(res.data.session);
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to open session');
    }
  };

  return (
    <div
      style={{ minHeight: '100vh', background: 'rgba(0,0,0,0.85)' }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Card */}
      <div className="w-full max-w-md bg-[#1e2235] border border-[#3d4270] rounded-2xl shadow-2xl overflow-hidden">

        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-orange-500 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
              <Lock size={20} className="text-white" />
            </div>
            <div>
              <h2 className="text-white font-bold text-base">Open POS Session</h2>
              <p className="text-orange-100 text-xs mt-0.5">
                {user?.name} · {user?.branch?.name || 'No branch'}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-5">

          {/* Step indicator */}
          <div className="flex items-center gap-2 mb-2">
            {['Register', 'Balance'].map((s, i) => (
              <div key={s} className="flex items-center gap-2 flex-1">
                <div className={clsx(
                  'w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold shrink-0',
                  step > i + 1
                    ? 'bg-green-500 text-white'
                    : step === i + 1
                      ? 'bg-orange-500 text-white'
                      : 'bg-[#2d3154] text-gray-500'
                )}>
                  {step > i + 1 ? '✓' : i + 1}
                </div>
                <span className={clsx(
                  'text-xs font-medium',
                  step === i + 1 ? 'text-orange-400' : 'text-gray-500'
                )}>{s}</span>
                {i < 1 && <div className="flex-1 h-px bg-[#3d4270]" />}
              </div>
            ))}
          </div>

          {/* ── Step 1: Select Register ────────────── */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs text-gray-400 mb-2 font-medium">
                  Select POS Register *
                </label>
                {regLoading ? (
                  <div className="space-y-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="h-14 bg-[#2d3154] rounded-xl animate-pulse" />
                    ))}
                  </div>
                ) : registers.length === 0 ? (
                  <div className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/30 rounded-xl">
                    <AlertCircle size={18} className="text-red-400 shrink-0" />
                    <div>
                      <p className="text-sm text-red-300 font-medium">No registers available</p>
                      <p className="text-xs text-red-400 mt-0.5">Contact your admin to set up a register</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {registers.map((reg) => {
                      const isOccupied = reg.currentSession?.status === 'open';
                      return (
                        <label
                          key={reg._id}
                          className={clsx(
                            'flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all',
                            isOccupied
                              ? 'border-[#2d3154] opacity-50 cursor-not-allowed'
                              : selectedRegId === reg._id
                                ? 'border-orange-500 bg-orange-500/10'
                                : 'border-[#2d3154] hover:border-[#3d4270]'
                          )}
                        >
                          <input
                            type="radio"
                            value={reg._id}
                            disabled={isOccupied}
                            {...register('registerId')}
                            className="accent-orange-500"
                          />
                          <div className="w-10 h-10 bg-[#2d3154] rounded-lg flex items-center justify-center shrink-0">
                            <Monitor size={18} className={selectedRegId === reg._id ? 'text-orange-400' : 'text-gray-500'} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-white">{reg.name}</p>
                            <p className="text-xs text-gray-500 font-mono">{reg.code}</p>
                          </div>
                          {isOccupied ? (
                            <span className="text-xs bg-red-500/20 text-red-400 border border-red-500/30 px-2 py-1 rounded-full font-medium">
                              In use
                            </span>
                          ) : (
                            <span className="text-xs bg-green-500/20 text-green-400 border border-green-500/30 px-2 py-1 rounded-full font-medium">
                              Available
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </div>
                )}
                {errors.registerId && (
                  <p className="text-xs text-red-400 mt-1">{errors.registerId.message}</p>
                )}
              </div>

              <button
                type="button"
                disabled={!selectedRegId}
                onClick={() => setStep(2)}
                className="w-full py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl font-semibold text-sm transition-colors"
              >
                Continue →
              </button>
            </div>
          )}

          {/* ── Step 2: Opening Balance ────────────── */}
          {step === 2 && (
            <div className="space-y-4">
              {/* Selected register info */}
              <div className="flex items-center gap-3 p-3 bg-[#2d3154] rounded-xl">
                <Monitor size={16} className="text-orange-400 shrink-0" />
                <div>
                  <p className="text-xs text-gray-400">Register</p>
                  <p className="text-sm font-semibold text-white">{selectedReg?.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="ml-auto text-xs text-orange-400 hover:text-orange-300"
                >
                  Change
                </button>
              </div>

              {/* Amount display */}
              <div className="bg-[#0f1120] rounded-2xl p-5 text-center border border-[#2d3154]">
                <p className="text-xs text-gray-500 mb-2">Opening Cash Balance</p>
                <div className="flex items-center justify-center gap-2">
                  <span className="text-2xl text-orange-400 font-bold">RS</span>
                  <input
                    {...register('openingBalance')}
                    type="number"
                    step="0.01"
                    min="0"
                    className="text-4xl font-bold text-white bg-transparent border-none outline-none w-40 text-center"
                    placeholder="0.00"
                  />
                </div>
                {errors.openingBalance && (
                  <p className="text-xs text-red-400 mt-1">{errors.openingBalance.message}</p>
                )}
              </div>

              {/* Quick amount buttons */}
              <div>
                <p className="text-xs text-gray-500 mb-2">Quick amounts</p>
                <div className="grid grid-cols-3 gap-2">
                  {QUICK_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setValue('openingBalance', amt)}
                      className={clsx(
                        'py-2.5 rounded-lg text-sm font-medium transition-colors border',
                        parseFloat(balanceVal) === amt
                          ? 'bg-orange-500 text-white border-orange-500'
                          : 'bg-[#2d3154] text-gray-300 border-[#3d4270] hover:border-orange-500/50 hover:text-orange-400'
                      )}
                    >
                      {amt === 0 ? 'Empty' : `${amt}`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Responsibility notice */}
              <div className="flex items-start gap-2 p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                <AlertCircle size={14} className="text-amber-400 shrink-0 mt-0.5" />
                <p className="text-xs text-amber-300/80 leading-relaxed">
                  You are responsible for all transactions in this session.
                  The opening balance will be tracked against your closing report.
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 py-3 rounded-xl border border-[#3d4270] text-gray-400 hover:bg-[#2d3154] text-sm transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="flex-1 py-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-60 text-white rounded-xl font-semibold text-sm transition-colors flex items-center justify-center gap-2"
                >
                  {isLoading
                    ? <><Loader2 size={16} className="animate-spin" /> Opening…</>
                    : '🔓 Open Session'
                  }
                </button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};

export default SessionModal;