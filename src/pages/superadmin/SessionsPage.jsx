import { useState }               from 'react';
import { format }                 from 'date-fns';
import { Eye }                    from 'lucide-react';
import { useGetSessionsQuery }    from '../../features/pos-session/sessions/sessionsApi';
import DarkDataTable              from '../../components/menu/DarkDataTable';
import StatusBadge                from '../../components/common/StatusBadge';

const SessionsPage = () => {
  const [page,   setPage]   = useState(1);
  const [status, setStatus] = useState('');

  const { data, isLoading } = useGetSessionsQuery({ page, status, limit: 20 });

  const sessions   = data?.data      || [];
  const pagination = data?.pagination;

  const COLUMNS = [
    {
      key: 'register', title: 'Register',
      render: (v) => <span className="text-white font-medium text-sm">{v?.name || '—'}</span>,
    },
    {
      key: 'branch', title: 'Branch',
      render: (v) => <span className="text-gray-400 text-xs">{v?.name || '—'}</span>,
    },
    {
      key: 'openedBy', title: 'Opened By',
      render: (v) => <span className="text-gray-300 text-xs">{v?.name || '—'}</span>,
    },
    {
      key: 'status', title: 'Status',
      render: (v) => <StatusBadge status={v} />,
    },
    {
      key: 'openingBalance', title: 'Opening',
      render: (v) => <span className="text-xs text-gray-400">RS {(v||0).toFixed(2)}</span>,
    },
    {
      key: 'summary', title: 'Revenue',
      render: (v) => (
        <span className="text-xs text-green-400 font-medium">
          RS {(v?.totalRevenue||0).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'openedAt', title: 'Opened At',
      render: (v) => (
        <span className="text-gray-500 text-xs">
          {v ? format(new Date(v), 'dd MMM HH:mm') : '—'}
        </span>
      ),
    },
    {
      key: 'closedAt', title: 'Closed At',
      render: (v) => (
        <span className="text-gray-500 text-xs">
          {v ? format(new Date(v), 'dd MMM HH:mm') : '—'}
        </span>
      ),
    },
    {
      key: 'variance', title: 'Variance',
      render: (v) => v === undefined ? '—' : (
        <span className={`text-xs font-medium ${
          Math.abs(v) < 1 ? 'text-green-400' : 'text-amber-400'
        }`}>
          {v >= 0 ? '+' : ''}{(v||0).toFixed(2)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">POS Sessions</h1>
          <p className="text-sm text-gray-500 mt-0.5">{pagination?.total || 0} sessions</p>
        </div>
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="input w-auto text-sm"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      <DarkDataTable
        columns={COLUMNS}
        data={sessions}
        loading={isLoading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No sessions found"
      />
    </div>
  );
};

export default SessionsPage;