import { useState }  from 'react';
import { Plus, Search }           from 'lucide-react';
import { format }                 from 'date-fns';
import { FolderOpen, Package, Pencil, Trash2 } from 'lucide-react';
import { useNavigate }            from 'react-router-dom';
import toast                      from 'react-hot-toast';
import {
  useGetMenusQuery,
  useDeleteMenuMutation,
  useToggleMenuMutation,
} from '../../features/menu-management/menus/menusApi';
import DarkDataTable   from '../../components/menu/DarkDataTable';
import ActionDropdown  from '../../components/menu/ActionDropdown';
import ActivationBadge from '../../components/menu/ActivationBadge';
import MenuFormModal   from '../../components/menu/MenuFormModal';

const AllMenusPage = () => {
  const navigate    = useNavigate();
  const [page,      setPage]      = useState(1);
  const [search,    setSearch]    = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing,   setEditing]   = useState(null);

  const { data, isLoading }  = useGetMenusQuery({ page, search, limit: 15 });
  const [deleteMenu]         = useDeleteMenuMutation();
  const [toggleMenu]         = useToggleMenuMutation();

  const menus      = data?.data      || [];
  const pagination = data?.pagination;

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this menu?')) return;
    try { await deleteMenu(id).unwrap(); toast.success('Menu deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  const handleToggle = async (id) => {
    try { await toggleMenu(id).unwrap(); toast.success('Status updated'); }
    catch { toast.error('Failed to update'); }
  };

  const COLUMNS = [
    {
      key: 'name', title: 'Name',
      render: (v) => <span className="font-semibold text-white">{v}</span>,
    },
    {
      key: 'branch', title: 'Branch',
      render: (v) => <span className="text-gray-400 text-sm">{v?.name || '—'}</span>,
    },
    {
      key: 'isActive', title: 'Activation',
      render: (v, row) => (
        <ActivationBadge active={v} onClick={() => handleToggle(row._id)} />
      ),
    },
    {
      key: 'createdAt', title: 'Created at',
      render: (v) => (
        <span className="text-gray-500 text-xs">
          {v ? format(new Date(v), 'yyyy-MM-dd hh:mm a') : '—'}
        </span>
      ),
    },
    {
      key: 'updatedAt', title: 'Updated at',
      render: (v) => (
        <span className="text-gray-500 text-xs">
          {v ? format(new Date(v), 'yyyy-MM-dd hh:mm a') : '—'}
        </span>
      ),
    },
    {
      key: '_id', title: 'Actions', className: 'text-right',
      render: (v, row) => (
        <ActionDropdown
          actions={[
            {
              label:   'Categories',
              icon:    <FolderOpen size={14} />,
              onClick: () => navigate(`/menu/categories?menu=${v}`),
            },
            {
              label:   'Products',
              icon:    <Package size={14} />,
              onClick: () => navigate(`/menu/products?menu=${v}`),
            },
            {
              label:   'Edit Menu',
              icon:    <Pencil size={14} />,
              onClick: () => { setEditing(row); setShowModal(true); },
            },
            { divider: true },
            {
              label:   'Delete Menu',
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
          <h1 className="text-xl font-bold text-white">All Menus</h1>
          <p className="text-sm text-gray-500 mt-0.5">{pagination?.total || 0} menus</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowModal(true); }}
          className="orange-btn"
        >
          <Plus size={16} /> Create Menu
        </button>
      </div>

      <div className="relative max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1); }}
          placeholder="Search menus..."
          className="menu-dark-input pl-9 w-full"
        />
      </div>

      <DarkDataTable
        columns={COLUMNS}
        data={menus}
        loading={isLoading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No menus found — create your first menu"
      />

      <MenuFormModal
        open={showModal}
        onClose={() => { setShowModal(false); setEditing(null); }}
        editing={editing}
      />
    </div>
  );
};

export default AllMenusPage;