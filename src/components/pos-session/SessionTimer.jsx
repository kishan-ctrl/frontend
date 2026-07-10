import { useState, useEffect } from 'react';
import { Clock }               from 'lucide-react';

const SessionTimer = ({ openedAt, className = '' }) => {
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!openedAt) return;
    const start = new Date(openedAt).getTime();
    const tick  = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [openedAt]);

  const hrs  = Math.floor(elapsed / 3600);
  const mins = Math.floor((elapsed % 3600) / 60);
  const secs = elapsed % 60;

  const fmt = (n) => String(n).padStart(2, '0');

  const isLong = elapsed > 8 * 3600;  // 8+ hour shift warning

  return (
    <div className={`flex items-center gap-1.5 ${className}`}>
      <Clock
        size={13}
        className={isLong ? 'text-amber-400 animate-pulse-soft' : 'text-gray-500'}
      />
      <span className={`font-mono text-xs font-medium ${
        isLong ? 'text-amber-400' : 'text-gray-400'
      }`}>
        {fmt(hrs)}:{fmt(mins)}:{fmt(secs)}
      </span>
    </div>
  );
};

export default SessionTimer;