import { useState, useCallback } from 'react';
import { useGetOrdersQuery }      from '../../features/orders/ordersApi';
import DataTable    from '../../components/common/DataTable';
import StatusBadge  from '../../components/common/StatusBadge';
import SearchBar    from '../../components/common/SearchBar';
import { format }   from 'date-fns';
import { Eye, Filter } from 'lucide-react';

const STATUS_OPTS = ['pending','confirmed','preparing','ready','served','completed','cancelled','hold'];
const TYPE_OPTS   = ['dine_in','take_away','pickup'];

const OrdersPage = () => {
  const [page,    setPage]    = useState(1);
  const [search,  setSearch]  = useState('');
  const [status,  setStatus]  = useState('');
  const [type,    setType]    = useState('');

  const { data, isLoading } = useGetOrdersQuery({
    page, search, status, type, limit: 20
  });

  const orders     = data?.data     || [];
  const pagination = data?.pagination;

  const COLUMNS = [
    { key: 'referenceNo',  title: 'Reference',       render: (v) => <span className="font-mono text-xs text-gray-700">{v}</span> },
    { key: 'customerName', title: 'Customer',         render: (v) => v || '—' },
    { key: 'branch',       title: 'Branch',           render: (v, r) => r.branch?.name || '—' },
    { key: 'type',         title: 'Type',             render: (v) => <StatusBadge status={v} /> },
    { key: 'status',       title: 'Status',           render: (v) => <StatusBadge status={v} /> },
    { key: 'paymentStatus',title: 'Payment',          render: (v) => <StatusBadge status={v} /> },
    { key: 'total',        title: 'Total',            render: (v) => `RS ${(v||0).toFixed(2)}` },
    { key: 'createdAt',    title: 'Created',          render: (v) => v ? format(new Date(v), 'dd MMM HH:mm') : '—' },
    { key: '_id',          title: 'Actions',          render: (v) => (
      <button className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700">
        <Eye size={14} />
      </button>
    )},
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500 mt-0.5">{pagination?.total || 0} total orders</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <SearchBar onSearch={useCallback((v) => { setSearch(v); setPage(1); }, [])} placeholder="Search by reference or customer..." />
        <select
          value={status}
          onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          className="input w-auto text-sm"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTS.map((s) => <option key={s} value={s}>{s.replace(/_/g,' ')}</option>)}
        </select>
        <select
          value={type}
          onChange={(e) => { setType(e.target.value); setPage(1); }}
          className="input w-auto text-sm"
        >
          <option value="">All Types</option>
          {TYPE_OPTS.map((t) => <option key={t} value={t}>{t.replace(/_/g,' ')}</option>)}
        </select>
      </div>

      <DataTable
        columns={COLUMNS}
        data={orders}
        loading={isLoading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No orders found"
      />
    </div>
  );
};

export default OrdersPage;