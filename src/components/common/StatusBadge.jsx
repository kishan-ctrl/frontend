import { clsx } from 'clsx';

const STATUS_STYLES = {
  active:      'bg-green-100  text-green-800',
  inactive:    'bg-gray-100   text-gray-600',
  pending:     'bg-yellow-100 text-yellow-800',
  confirmed:   'bg-blue-100   text-blue-800',
  preparing:   'bg-orange-100 text-orange-800',
  ready:       'bg-teal-100   text-teal-800',
  completed:   'bg-green-100  text-green-800',
  cancelled:   'bg-red-100    text-red-800',
  hold:        'bg-purple-100 text-purple-800',
  paid:        'bg-green-100  text-green-800',
  unpaid:      'bg-red-100    text-red-700',
  partial:     'bg-yellow-100 text-yellow-800',
  open:        'bg-blue-100   text-blue-800',
  closed:      'bg-gray-100   text-gray-600',
  available:   'bg-green-100  text-green-800',
  occupied:    'bg-red-100    text-red-700',
  reserved:    'bg-purple-100 text-purple-800',
  dine_in:     'bg-indigo-100 text-indigo-800',
  take_away:   'bg-cyan-100   text-cyan-800',
  pickup:      'bg-teal-100   text-teal-800',
};

const StatusBadge = ({ status, label }) => (
  <span className={clsx('badge', STATUS_STYLES[status] || 'bg-gray-100 text-gray-600')}>
    {label || status?.replace(/_/g, ' ')}
  </span>
);

export default StatusBadge;