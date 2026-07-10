import { useState }         from 'react';
import { Plus, Search }     from 'lucide-react';
import { format }           from 'date-fns';
import { Pencil, Trash2, ExternalLink, Copy } from 'lucide-react';
import { QrCode }           from 'lucide-react';
import toast                from 'react-hot-toast';
import {
  useGetOnlineMenusQuery,
  useDeleteOnlineMenuMutation,
} from '../../features/menu-management/online-menus/onlineMenusApi';
import DarkDataTable         from '../../components/menu/DarkDataTable';
import ActionDropdown        from '../../components/menu/ActionDropdown';
import ActivationBadge      from '../../components/menu/ActivationBadge';
import QRModal              from '../../components/menu/QRModal';
import OnlineMenuFormModal  from '../../components/menu/OnlineMenuFormModal';

const OnlineMenusPage = () => {
  const [search,   setSearch]   = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing,  setEditing]  = useState(null);
  const [qrData,   setQrData]   = useState(null);

  const { data, isLoading } = useGetOnlineMenusQuery({ search });
  const [deleteOM]          = useDeleteOnlineMenuMutation();

  const onlineMenus = data?.data?.onlineMenus || [];

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this online menu?')) return;
    try { await deleteOM(id).unwrap(); toast.success('Deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  const handleCopyUrl = (slug) => {
    navigator.clipboard.writeText(`${window.location.origin}/menu/${slug}`);
    toast.success('URL copied!');
  };

  const COLUMNS = [
    {
      key: 'name', title: 'Name',
      render: (v) => <span className="font-semibold text-white">{v}</span>,
    },
    {
      key: 'branch', title: 'Branch',
      render: (v) => <span className="text-gray-400 text-xs">{v?.name || '—'}</span>,
    },
    {
      key: 'menu', title: 'Menu',
      render: (v) => <span className="text-gray-400 text-xs">{v?.name || '—'}</span>,
    },
    {
      key: 'slug', title: 'Slug',
      render: (v) => (
        <div className="flex items-center gap-2">
          <span className="text-orange-400 font-mono text-xs">{v}</span>
          <button
            onClick={() => handleCopyUrl(v)}
            className="text-gray-600 hover:text-gray-300 transition-colors"
          >
            <Copy size={11} />
          </button>
        </div>
      ),
    },
    {
      key: 'isActive', title: 'Activation',
      render: (v) => <ActivationBadge active={v} />,
    },
    {
      key: 'qrCode', title: 'QR Code',
      render: (v, row) => (
        <button
          onClick={() => setQrData({ name: row.name, qrCode: row.qrCode, slug: row.slug })}
          className="flex items-center gap-1.5 px-3 py-1 bg-[#2d3154] hover:bg-[#3d4270] rounded-lg text-xs text-gray-300 transition-colors"
        >
          <QrCode size={12} className="text-orange-400" />
          View Qrcode
        </button>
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
              label:   'Edit Online menu',
              icon:    <Pencil size={14} />,
              onClick: () => { setEditing(row); setShowForm(true); },
            },
            {
              label:   'Open in Browser',
              icon:    <ExternalLink size={14} />,
              onClick: () => window.open(`/menu/${row.slug}`, '_blank'),
            },
            { divider: true },
            {
              label:   'Delete Online menu',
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
          <h1 className="text-xl font-bold text-white">Online Menus</h1>
          <p className="text-sm text-gray-500 mt-0.5">{onlineMenus.length} online menus</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowForm(true); }}
          className="orange-btn"
        >
          <Plus size={16} /> Create Online Menu
        </button>
      </div>

      <div className="relative max-w-xs">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search here..."
          className="menu-dark-input pl-9 w-full"
        />
      </div>

      <DarkDataTable
        columns={COLUMNS}
        data={onlineMenus}
        loading={isLoading}
        emptyMessage="No online menus yet"
      />

      {qrData && (
        <QRModal
          name={qrData.name}
          qrCode={qrData.qrCode}
          slug={qrData.slug}
          onClose={() => setQrData(null)}
        />
      )}

      <OnlineMenuFormModal
        open={showForm}
        onClose={() => { setShowForm(false); setEditing(null); }}
        editing={editing}
      />
    </div>
  );
};

export default OnlineMenusPage;