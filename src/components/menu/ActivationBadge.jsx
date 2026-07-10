import { clsx } from 'clsx';

const ActivationBadge = ({ active, onClick }) => {
  return (
    <button
      onClick={onClick}
      className={clsx(
        'inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium transition-colors',
        active
          ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
          : 'bg-gray-700/50 text-gray-400 hover:bg-gray-700'
      )}
      disabled={!onClick}
      type={onClick ? 'button' : 'div'}
    >
      <span className={clsx('w-1.5 h-1.5 rounded-full', active ? 'bg-green-400' : 'bg-gray-500')} />
      {active ? 'Active' : 'Inactive'}
    </button>
  );
};

export default ActivationBadge;
