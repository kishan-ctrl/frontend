import { useState }              from 'react';
import { Plus, Search }          from 'lucide-react';
import { format }                from 'date-fns';
import { Pencil, Trash2 }        from 'lucide-react';
import toast                     from 'react-hot-toast';
import {
  useGetMenuOptionsQuery,
  useDeleteMenuOptionMutation,
} from '../../features/menu-management/options/optionsApi';
import DarkDataTable    from '../../components/menu/DarkDataTable';
import ActionDropdown   from '../../components/menu/ActionDropdown';
import OptionsFormModal from '../../components/menu/OptionsFormModal';

const OptionsPage = () => {
  const [search,    setSearch]    = useState('');
  const [page,      setPage]      = useState(1);
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState(null);

  const { data, isLoading } = useGetMenuOptionsQuery({ page, search, limit: 15 });
  const [deleteOption]      = useDeleteMenuOptionMutation();

  const options    = data?.data      || [];
  const pagination = data?.pagination;

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this option?')) return;
    try { await deleteOption(id).unwrap(); toast.success('Option deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  const TYPE_BADGE = {
    single:   'bg-blue-500/20 text-blue-400 border border-blue-500/30',
    multiple: 'bg-purple-500/20 text-purple-400 border border-purple-500/30',
  };

  const COLUMNS = [
    {
      key: 'name', title: 'Name',
      render: (v) => <span className="font-semibold text-white text-sm">{v}</span>,
    },
    {
      key: 'branch', title: 'Branch',
      render: (v) => <span className="text-gray-400 text-xs">{v?.name || '—'}</span>,
    },
    {
      key: 'type', title: 'Type',
      render: (v) => (
        <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${TYPE_BADGE[v] || 'bg-gray-700 text-gray-400'}`}>
          {v}
        </span>
      ),
    },
    {
      key: 'items', title: 'Items',
      render: (v) => (
        <span className="text-xs text-gray-400">{v?.length || 0} items</span>
      ),
    },
    {
      key: 'isRequired', title: 'Required',
      render: (v) => (
        <span className={`text-xs px-2 py-0.5 rounded-full ${
          v ? 'bg-orange-500/20 text-orange-400' : 'bg-gray-700 text-gray-500'
        }`}>
          {v ? 'Required' : 'Optional'}
        </span>
      ),
    },
    {
      key: 'createdAt', title: 'Created At',
      render: (v) => (
        <span className="text-gray-500 text-xs">
          {v ? format(new Date(v), 'yyyy-MM-dd') : '—'}
        </span>
      ),
    },
    {
      key: 'updatedAt', title: 'Updated At',
      render: (v) => (
        <span className="text-gray-500 text-xs">
          {v ? format(new Date(v), 'yyyy-MM-dd') : '—'}
        </span>
      ),
    },
    {
      key: '_id', title: 'Actions', className: 'text-right',
      render: (v, row) => (
        <ActionDropdown
          actions={[
            {
              label:   'Edit Option',
              icon:    <Pencil size={14} />,
              onClick: () => { setEditing(row); setShowModal(true); },
            },
            { divider: true },
            {
              label:   'Delete Option',
              icon:    <Trash2 size={14} />,
              danger:  true,
              onClick: () => handleDelete(v),
            },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="menu-dark min-h-screen p-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Options</h1>
          <p className="text-sm text-gray-500 mt-0.5">{pagination?.total || 0} options</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="orange-btn"
        >
          <Plus size={16} /> Create Option
        </button>
      </div>

      <div className="relative max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search options..."
          className="menu-dark-input pl-9 w-full"
        />
      </div>

      <DarkDataTable
        columns={COLUMNS}
        data={options}
        loading={isLoading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No options found — create your first option"
      />

      <OptionsFormModal
        open={showModal}
        onClose={() => { setShowModal(false); setEditing(null); }}
        editing={editing}
      />
    </div>
  );
};

export default OptionsPage;