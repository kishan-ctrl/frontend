import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector }     from 'react-redux';
import { Search }                       from 'lucide-react';
import { clsx }                         from 'clsx';
import { addToCart }                    from '../../features/pos/posSlice';
import { useGetMenuItemsQuery }         from '../../features/menu/menuApi';
import { useGetCategoriesQuery }        from '../../features/menu/menuApi';
import { getCachedMenuItems,
         getCachedCategories }          from '../../offline/db';
import { selectCurrentUser }            from '../../features/auth/authSlice';
import toast                            from 'react-hot-toast';

const ProductGrid = ({ categoryId, onCategoryChange, search, onSearchChange, searchRef }) => {
  const dispatch = useDispatch();
  const isOnline = useSelector((s) => s.offline.isOnline);
  const user     = useSelector(selectCurrentUser);

  const [offlineItems, setOfflineItems] = useState([]);
  const [offlineCats,  setOfflineCats]  = useState([]);

  // ── Resolve branch ID from user ──────────────────
  // user.branch can be a string ID or a populated object
  const branchId = user?.branch?._id || user?.branch || undefined;
  const roleType = user?.role?.roleType;

  // Admin/SuperAdmin see all — others filtered by branch
  const isAdminLevel = ['super_admin', 'admin'].includes(roleType);

  // Build query params — explicitly send branch for non-admins
  const categoryParams = {
    isActive: true,
    ...(!isAdminLevel && branchId ? { branch: branchId } : {}),
  };

  const menuParams = {
    category: categoryId  || undefined,
    search:   search      || undefined,
    active:   true,
    limit:    100,
    ...(!isAdminLevel && branchId ? { branch: branchId } : {}),
  };

  const categorySourceParams = {
    active: true,
    limit:  100,
    ...(!isAdminLevel && branchId ? { branch: branchId } : {}),
  };

  const {
    data: menuData,
    isLoading: menuLoading,
  } = useGetMenuItemsQuery(menuParams, { skip: !isOnline });

  const {
    data: catData,
    isLoading: catLoading,
  } = useGetCategoriesQuery(categoryParams, { skip: !isOnline });

  const {
    data: categoryItemsData,
  } = useGetMenuItemsQuery(categorySourceParams, { skip: !isOnline });

  // Offline fallback
  useEffect(() => {
    if (!isOnline) {
      getCachedMenuItems(branchId).then(setOfflineItems);
      getCachedCategories().then(setOfflineCats);
    }
  }, [isOnline, branchId]);

  const items         = isOnline ? (menuData?.data || [])            : offlineItems;
  const apiCategories = isOnline ? (catData?.data?.categories || []) : offlineCats;
  const categoryItems = categoryItemsData?.data || items;
  const isLoading     = isOnline ? menuLoading                       : false;

  const productCategories = useMemo(() => {
    const byId = new Map();

    categoryItems.forEach((item) => {
      const category = item.category;
      const id = category?._id || (typeof category === 'string' ? category : null);
      const name = category?.name;

      if (id && name && !byId.has(id)) {
        byId.set(id, { _id: id, name });
      }
    });

    return Array.from(byId.values());
  }, [categoryItems]);

  const categories = useMemo(() => {
    const byId = new Map();

    [...apiCategories, ...productCategories].forEach((category) => {
      const id = category?._id;
      if (id && !byId.has(id)) byId.set(id, category);
    });

    return Array.from(byId.values());
  }, [apiCategories, productCategories]);

  const filtered = items.filter((i) => {
    const matchCat    = !categoryId
      || i.category?._id === categoryId
      || i.category === categoryId;
    const matchSearch = !search
      || i.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const handleAdd = (item) => {
    dispatch(addToCart({
      menuItemId: item._id,
      name:       item.name,
      price:      item.price,
      image:      item.image,
      category:   item.category?.name,
    }));
    toast.success(`${item.name} added`, {
      duration: 800,
      position: 'bottom-right',
    });
  };

  return (
    <div className="flex flex-col flex-1 overflow-hidden bg-gray-50">
      {/* Search */}
      <div className="px-4 py-3 bg-white border-b border-gray-100">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            ref={searchRef}
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search menu items... (F4)"
            className="input pl-9 w-full"
          />
        </div>
      </div>

      {/* Categories */}
      <div className="flex gap-2 px-4 py-2.5 bg-white border-b border-gray-100 overflow-x-auto scrollbar-hide shrink-0">
        <button
          onClick={() => onCategoryChange(null)}
          className={clsx(
            'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0',
            !categoryId
              ? 'bg-primary-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          )}
        >
          All
        </button>

        {catLoading ? (
          // Skeleton loaders for categories
          [...Array(5)].map((_, i) => (
            <div key={i} className="skeleton h-7 w-20 rounded-full shrink-0" />
          ))
        ) : categories.length === 0 ? (
          // No categories found — show debug hint in dev
          process.env.NODE_ENV === 'development' && (
            <span className="text-xs text-amber-500 py-1.5">
              No categories for branch: {branchId || 'unknown'}
            </span>
          )
        ) : (
          categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => onCategoryChange(cat._id)}
              className={clsx(
                'px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0',
                categoryId === cat._id
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              )}
            >
              {cat.name}
            </button>
          ))
        )}
      </div>

      {/* Product Grid */}
      <div className="flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="skeleton h-32 rounded-xl" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 gap-2">
            <Search size={40} strokeWidth={1} />
            <p className="text-sm">No items found</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3">
            {filtered.map((item) => (
              <ProductCard key={item._id} item={item} onAdd={handleAdd} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const ProductCard = ({ item, onAdd }) => (
  <button
    onClick={() => onAdd(item)}
    className="bg-white rounded-xl border border-gray-200 p-3 text-left hover:border-primary-400 hover:shadow-md active:scale-95 transition-all duration-150 group"
  >
    <div className="aspect-square bg-gray-100 rounded-lg mb-2.5 overflow-hidden">
      {item.image ? (
        <img
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform"
        />
      ) : (
        <div className="w-full h-full flex items-center justify-center text-2xl bg-gradient-to-br from-primary-50 to-primary-100">
          🍽️
        </div>
      )}
    </div>
    <p className="text-xs font-semibold text-gray-800 line-clamp-2 leading-tight">{item.name}</p>
    <p className="text-sm font-bold text-primary-600 mt-1">
      RS {item.price.toFixed(2)}
    </p>
    {item.variants?.length > 0 && (
      <p className="text-xs text-gray-400 mt-0.5">{item.variants.length} variants</p>
    )}
  </button>
);

export default ProductGrid;
