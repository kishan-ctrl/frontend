const KitchenStats = ({ orders }) => {
  const pending   = orders.filter((o) => ['pending', 'confirmed'].includes(o.status)).length;
  const preparing = orders.filter((o) => o.status === 'preparing').length;
  const ready     = orders.filter((o) => o.status === 'ready').length;

  // Average wait time in minutes
  const avgWait = orders.length
    ? Math.round(
        orders.reduce((a, o) => a + (o.elapsedSeconds || 0), 0)
        / orders.length / 60
      )
    : 0;

  const STATS = [
    { label: 'New',      value: pending,   color: 'text-yellow-400', bg: 'bg-yellow-400/10' },
    { label: 'Cooking',  value: preparing, color: 'text-blue-400',   bg: 'bg-blue-400/10'  },
    { label: 'Ready',    value: ready,     color: 'text-green-400',  bg: 'bg-green-400/10' },
    { label: 'Avg Wait', value: `${avgWait}m`, color: 'text-orange-400', bg: 'bg-orange-400/10' },
  ];

  return (
    <div className="grid grid-cols-4 gap-0 border-b border-gray-800 shrink-0">
      {STATS.map(({ label, value, color, bg }) => (
        <div key={label} className={`${bg} flex flex-col items-center justify-center py-2.5 border-r border-gray-800 last:border-r-0`}>
          <span className={`text-xl font-bold font-mono ${color}`}>{value}</span>
          <span className="text-xs text-gray-500 mt-0.5">{label}</span>
        </div>
      ))}
    </div>
  );
};

export default KitchenStats;
