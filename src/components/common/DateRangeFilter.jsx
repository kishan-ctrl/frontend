import { useState } from 'react';
import { Calendar, ChevronDown } from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth,
         startOfWeek, endOfWeek, subMonths } from 'date-fns';
import { clsx } from 'clsx';

const PRESETS = [
  { label: 'Today',        fn: () => ({ from: new Date(), to: new Date() }) },
  { label: 'Yesterday',    fn: () => ({ from: subDays(new Date(), 1), to: subDays(new Date(), 1) }) },
  { label: 'This week',    fn: () => ({ from: startOfWeek(new Date()), to: endOfWeek(new Date()) }) },
  { label: 'This month',   fn: () => ({ from: startOfMonth(new Date()), to: endOfMonth(new Date()) }) },
  { label: 'Last 7 days',  fn: () => ({ from: subDays(new Date(), 6), to: new Date() }) },
  { label: 'Last 30 days', fn: () => ({ from: subDays(new Date(), 29), to: new Date() }) },
  { label: 'Last month',   fn: () => ({
    from: startOfMonth(subMonths(new Date(), 1)),
    to:   endOfMonth(subMonths(new Date(), 1)),
  })},
];

const fmt = (d) => format(d, 'yyyy-MM-dd');

const DateRangeFilter = ({ onChange, defaultPreset = 2 }) => {
  const [open,   setOpen]   = useState(false);
  const [active, setActive] = useState(defaultPreset);
  const [from,   setFrom]   = useState(fmt(PRESETS[defaultPreset].fn().from));
  const [to,     setTo]     = useState(fmt(PRESETS[defaultPreset].fn().to));

  const applyPreset = (idx) => {
    const { from: f, to: t } = PRESETS[idx].fn();
    const fStr = fmt(f), tStr = fmt(t);
    setActive(idx); setFrom(fStr); setTo(tStr);
    onChange({ from: fStr, to: tStr });
    setOpen(false);
  };

  const applyCustom = () => {
    setActive(null);
    onChange({ from, to });
    setOpen(false);
  };

  const activeLabel = active !== null
    ? PRESETS[active].label
    : `${from} → ${to}`;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:border-gray-300 transition-colors"
      >
        <Calendar size={15} className="text-gray-400" />
        {activeLabel}
        <ChevronDown size={14} className={clsx('text-gray-400 transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute right-0 mt-1 w-72 bg-white rounded-xl border border-gray-200 shadow-xl z-30 p-3 animate-slide-down">
          {/* Presets */}
          <div className="grid grid-cols-2 gap-1 mb-3">
            {PRESETS.map((p, i) => (
              <button
                key={i}
                onClick={() => applyPreset(i)}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-colors text-left',
                  active === i
                    ? 'bg-primary-600 text-white'
                    : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                )}
              >
                {p.label}
              </button>
            ))}
          </div>

          {/* Custom range */}
          <div className="border-t pt-3 space-y-2">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Custom Range</p>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-gray-500 mb-1 block">From</label>
                <input
                  type="date"
                  value={from}
                  max={to}
                  onChange={(e) => setFrom(e.target.value)}
                  className="input text-xs py-1.5"
                />
              </div>
              <div>
                <label className="text-xs text-gray-500 mb-1 block">To</label>
                <input
                  type="date"
                  value={to}
                  min={from}
                  max={fmt(new Date())}
                  onChange={(e) => setTo(e.target.value)}
                  className="input text-xs py-1.5"
                />
              </div>
            </div>
            <button onClick={applyCustom} className="btn-primary w-full justify-center py-1.5 text-xs">
              Apply
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DateRangeFilter;