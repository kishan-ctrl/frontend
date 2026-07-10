import { useState }              from 'react';
import { useSearchParams }       from 'react-router-dom';
import { Plus, Search }          from 'lucide-react';
import { format }                from 'date-fns';
import { Pencil, Trash2 }        from 'lucide-react';
import toast                     from 'react-hot-toast';
import {
  useGetProductsQuery,
  useDeleteProductMutation,
  useToggleProductMutation,
} from '../../features/menu-management/products/productsApi';
import { useGetMenusQuery }      from '../../features/menu-management/menus/menusApi';
import { useGetCategoriesQuery } from '../../features/menu-management/categories/categoriesApi';
import DarkDataTable             from '../../components/menu/DarkDataTable';
import ActionDropdown            from '../../components/menu/ActionDropdown';
import ActivationBadge          from '../../components/menu/ActivationBadge';
import ProductFormDrawer        from '../../components/menu/ProductFormDrawer';

const BASE = process.env.REACT_APP_API_URL?.replace('/api/v1', '') || 'http://localhost:5000';

const ProductsPage = () => {
  const [searchParams] = useSearchParams();
  const [page,         setPage]       = useState(1);
  const [search,       setSearch]     = useState('');
  const [menuFilter,   setMenuFilter] = useState(searchParams.get('menu') || '');
  const [catFilter,    setCatFilter]  = useState('');
  const [showDrawer,   setShowDrawer] = useState(false);
  const [editing,      setEditing]    = useState(null);

  const { data, isLoading }   = useGetProductsQuery({
    page,
    search: search || undefined,
    menu:     menuFilter  || undefined,
    category: catFilter   || undefined,
    limit: 15,
  });
  const { data: menusData }   = useGetMenusQuery({});
  const { data: catsData }    = useGetCategoriesQuery(
    { menu: menuFilter },
    { skip: !menuFilter }
  );
  const [deleteProduct]       = useDeleteProductMutation();
  const [toggleProduct]       = useToggleProductMutation();

  const menus    = menusData?.data         || [];
  const cats     = catsData?.data?.categories || [];
  const products = data?.data              || [];
  const pagination = data?.pagination;

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try { await deleteProduct(id).unwrap(); toast.success('Product deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  const handleToggle = async (id) => {
    try { await toggleProduct(id).unwrap(); toast.success('Status updated'); }
    catch { toast.error('Failed'); }
  };

  const COLUMNS = [
    {
      key: 'images', title: 'Thumbnail', className: 'w-16',
      render: (v) => {
        const primary = v?.find((img) => img.isPrimary) || v?.[0];
        return primary ? (
          <img
            src={primary.url?.startsWith('http') ? primary.url : `${BASE}/${primary.url}`}
            alt="product"
            className="w-10 h-10 rounded-lg object-cover border border-[#3d4270]"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : (
          <div className="w-10 h-10 rounded-lg bg-[#2d3154] flex items-center justify-center text-lg">
            🍽️
          </div>
        );
      },
    },
    {
      key: 'name', title: 'Name',
      render: (v, row) => (
        <div>
          <p className="font-semibold text-white text-sm">{v}</p>
          {row.category && (
            <p className="text-xs text-gray-500 mt-0.5">{row.category?.name}</p>
          )}
        </div>
      ),
    },
    {
      key: 'price', title: 'Price',
      render: (v) => (
        <span className="text-orange-400 font-semibold text-sm">
          RS {(v || 0).toFixed(2)}
        </span>
      ),
    },
    {
      key: 'isActive', title: 'Activation',
      render: (v, row) => (
        <ActivationBadge active={v} onClick={() => handleToggle(row._id)} />
      ),
    },
    {
      key: 'createdAt', title: 'Created At',
      render: (v) => (
        <span className="text-gray-500 text-xs">
          {v ? format(new Date(v), 'yyyy-MM-dd hh:mm a') : '—'}
        </span>
      ),
    },
    {
      key: 'updatedAt', title: 'Updated At',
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
              label:   'Edit Product',
              icon:    <Pencil size={14} />,
              onClick: () => { setEditing(row); setShowDrawer(true); },
            },
            { divider: true },
            {
              label:   'Delete Product',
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
          <h1 className="text-xl font-bold text-white">Products</h1>
          <p className="text-sm text-gray-500 mt-0.5">{pagination?.total || 0} products</p>
        </div>
        <button
          onClick={() => { setEditing(null); setShowDrawer(true); }}
          className="orange-btn"
        >
          <Plus size={16} /> Create Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search products..."
            className="menu-dark-input pl-9 w-60"
          />
        </div>

        <select
          value={menuFilter}
          onChange={(e) => {
            setMenuFilter(e.target.value);
            setCatFilter('');
            setPage(1);
          }}
          className="menu-dark-input w-44 text-sm"
        >
          <option value="">All Menus</option>
          {menus.map((m) => (
            <option key={m._id} value={m._id}>{m.name}</option>
          ))}
        </select>

        {menuFilter && (
          <select
            value={catFilter}
            onChange={(e) => { setCatFilter(e.target.value); setPage(1); }}
            className="menu-dark-input w-44 text-sm"
          >
            <option value="">All Categories</option>
            {cats.map((c) => (
              <option key={c._id} value={c._id}>{c.name}</option>
            ))}
          </select>
        )}
      </div>

      <DarkDataTable
        columns={COLUMNS}
        data={products}
        loading={isLoading}
        pagination={pagination}
        onPageChange={setPage}
        emptyMessage="No products found — create your first product"
      />

      <ProductFormDrawer
        open={showDrawer}
        onClose={() => { setShowDrawer(false); setEditing(null); }}
        editing={editing}
      />
    </div>
  );
};

export default ProductsPage;