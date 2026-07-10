import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { clsx } from 'clsx';

const StatCard = ({
  title, value, subtitle, growth,
  icon: Icon, iconColor = 'text-primary-600',
  iconBg   = 'bg-primary-50',
  loading  = false,
  prefix   = '', suffix = '',
}) => {
  const isPositive = growth > 0;
  const isNeutral  = growth === 0 || growth === undefined;

  if (loading) return (
    <div className="card p-5 space-y-3">
      <div className="skeleton h-4 w-24" />
      <div className="skeleton h-8 w-32" />
      <div className="skeleton h-3 w-20" />
    </div>
  );

  return (
    <div className="card p-5 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">
            {prefix}{typeof value === 'number' ? value.toLocaleString('en-SA', {
              minimumFractionDigits: prefix === 'RS ' ? 2 : 0,
              maximumFractionDigits: prefix === 'RS ' ? 2 : 0,
            }) : value}{suffix}
          </p>
          {subtitle && <p className="text-xs text-gray-400 mt-0.5">{subtitle}</p>}
        </div>
        {Icon && (
          <div className={clsx('w-10 h-10 rounded-xl flex items-center justify-center shrink-0', iconBg)}>
            <Icon size={20} className={iconColor} />
          </div>
        )}
      </div>

      {growth !== undefined && (
        <div className={clsx(
          'flex items-center gap-1 mt-3 text-xs font-medium',
          isNeutral  ? 'text-gray-400' :
          isPositive ? 'text-green-600' : 'text-red-500'
        )}>
          {isNeutral
            ? <Minus size={12} />
            : isPositive
              ? <TrendingUp size={12} />
              : <TrendingDown size={12} />}
          {isNeutral ? 'No change' : `${Math.abs(growth)}% vs previous period`}
        </div>
      )}
    </div>
  );
};

export default StatCard;