import { useState }              from 'react';
import { useSearchParams }       from 'react-router-dom';
import { Plus, FolderPlus }      from 'lucide-react';
import {
  useGetCategoryTreeQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation,
} from '../../features/menu-management/categories/categoriesApi';
import { useGetMenusQuery }      from '../../features/menu-management/menus/menusApi';
import CategoryTree              from '../../components/menu/CategoryTree';
import CategoryForm              from '../../components/menu/CategoryForm';
import toast                     from 'react-hot-toast';

const CategoriesPage = () => {
  const [searchParams]     = useSearchParams();
  const initialMenu        = searchParams.get('menu') || '';

  const [selectedMenu,    setSelectedMenu]    = useState(initialMenu);
  const [selectedParent,  setSelectedParent]  = useState(null);
  const [editing,         setEditing]         = useState(null);
  const [formMode,        setFormMode]        = useState(null);
  const [expandAll,       setExpandAll]       = useState(true);

  const { data: treeData, isLoading } = useGetCategoryTreeQuery(
    { menu: selectedMenu },
    { skip: !selectedMenu }
  );
  const { data: menusData } = useGetMenusQuery({});

  const [createCategory] = useCreateCategoryMutation();
  const [updateCategory] = useUpdateCategoryMutation();
  const [deleteCategory] = useDeleteCategoryMutation();

  const menus = menusData?.data || [];
  const tree  = treeData?.data?.tree || [];

  const handleAddRoot = () => {
    setSelectedParent(null);
    setEditing(null);
    setFormMode('root');
  };

  const handleAddSub = (parent) => {
    setSelectedParent(parent);
    setEditing(null);
    setFormMode('sub');
  };

  const handleEdit = (cat) => {
    setEditing(cat);
    setFormMode('edit');
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category and all its subcategories?')) return;
    try {
      await deleteCategory(id).unwrap();
      toast.success('Category deleted');
      if (editing?._id === id) { setEditing(null); setFormMode(null); }
    } catch {
      toast.error('Failed to delete');
    }
  };

  return (
    <div className="menu-dark flex" style={{ minHeight: 'calc(100vh - 64px)' }}>
      {/* ── Left: Tree Panel ──────────────────────── */}
      <div className="w-96 bg-[#1e2235] border-r border-[#2d3154] flex flex-col shrink-0">
        {/* Header */}
        <div className="px-4 py-4 border-b border-[#2d3154] space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-orange-400 text-lg">📂</span>
            <h2 className="text-sm font-bold text-white">Categories</h2>
          </div>

          <select
            value={selectedMenu}
            onChange={(e) => {
              setSelectedMenu(e.target.value);
              setFormMode(null);
              setEditing(null);
              setSelectedParent(null);
            }}
            className="menu-dark-input w-full text-xs"
          >
            <option value="">-- Select a Menu first --</option>
            {menus.map((m) => (
              <option key={m._id} value={m._id}>{m.name}</option>
            ))}
          </select>

          <div className="flex gap-2">
            <button
              onClick={handleAddRoot}
              disabled={!selectedMenu}
              className="orange-btn flex-1 justify-center text-xs py-2 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Plus size={12} /> Add Root Category
            </button>
            <button
              onClick={() => selectedParent && handleAddSub(selectedParent)}
              disabled={!selectedMenu || !selectedParent}
              className="flex-1 flex items-center justify-center gap-1 px-3 py-2 border border-orange-500/50 text-orange-400 rounded-lg text-xs font-medium hover:bg-orange-500/10 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FolderPlus size={12} /> Add Sub Category
            </button>
          </div>

          <div className="flex gap-3 text-xs">
            <button
              onClick={() => setExpandAll(true)}
              className="text-orange-400 hover:text-orange-300 transition-colors"
            >
              Expand All
            </button>
            <span className="text-gray-600">|</span>
            <button
              onClick={() => setExpandAll(false)}
              className="text-orange-400 hover:text-orange-300 transition-colors"
            >
              Collapse All
            </button>
          </div>
        </div>

        {/* Tree */}
        <div className="flex-1 overflow-y-auto p-2 scrollbar-hide">
          {!selectedMenu ? (
            <div className="text-center py-12 text-gray-600 text-sm space-y-2">
              <p className="text-2xl">📋</p>
              <p>Select a menu to view categories</p>
            </div>
          ) : isLoading ? (
            <div className="space-y-2 p-2">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="h-7 bg-[#2d3154] rounded animate-pulse"
                  style={{ marginLeft: `${(i % 4) * 12}px` }}
                />
              ))}
            </div>
          ) : tree.length === 0 ? (
            <div className="text-center py-12 text-gray-600 text-sm space-y-2">
              <p className="text-2xl">🗂️</p>
              <p>No categories yet</p>
              <p className="text-xs">Click "Add Root Category" to start</p>
            </div>
          ) : (
            <CategoryTree
              nodes={tree}
              expandAll={expandAll}
              selected={editing?._id || selectedParent?._id}
              onSelect={(cat) => setSelectedParent(cat)}
              onAddSub={handleAddSub}
              onEdit={handleEdit}
              onDelete={handleDelete}
            />
          )}
        </div>
      </div>

      {/* ── Right: Form Panel ─────────────────────── */}
      <div className="flex-1 p-6 overflow-y-auto">
        {formMode ? (
          <CategoryForm
            mode={formMode}
            parent={selectedParent}
            editing={editing}
            menuId={selectedMenu}
            onClose={() => { setFormMode(null); setEditing(null); }}
            onCreate={createCategory}
            onUpdate={updateCategory}
          />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-600 gap-3 min-h-64">
            <span className="text-6xl opacity-30">📂</span>
            <p className="text-sm">
              {selectedMenu
                ? 'Click a category or create a new one'
                : 'Select a menu first'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesPage;