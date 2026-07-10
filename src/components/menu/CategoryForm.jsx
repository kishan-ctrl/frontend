import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

const CategoryForm = ({
  mode = 'create',
  parent = null,
  editing = null,
  menuId,
  onClose,
  onCreate,
  onUpdate,
}) => {
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (editing && (mode === 'edit' || mode === 'sub')) {
      setFormData({
        name: editing.name || '',
        description: editing.description || '',
      });
    } else {
      setFormData({ name: '', description: '' });
    }
  }, [editing, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Category name is required');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        menu: menuId,
        name: formData.name,
        description: formData.description || undefined,
        parent: mode === 'sub' ? parent?._id : undefined,
      };

      if (editing) {
        await onUpdate({ id: editing._id, ...payload }).unwrap();
        toast.success('Category updated');
      } else {
        await onCreate(payload).unwrap();
        toast.success('Category created');
      }
      onClose?.();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save category');
    } finally {
      setLoading(false);
    }
  };

  const title = editing
    ? 'Edit Category'
    : mode === 'root'
    ? 'Create Root Category'
    : 'Create Subcategory';

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-white mb-1">{title}</h3>
        {parent && (
          <p className="text-xs text-gray-400">
            Parent: <span className="text-orange-400">{parent.name}</span>
          </p>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Category Name <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            className="w-full px-4 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50"
            placeholder="Enter category name"
            autoFocus
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-300 mb-2">
            Description
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50 resize-none"
            rows="3"
            placeholder="Enter category description"
          />
        </div>

        <div className="flex gap-3 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 px-4 py-2 rounded-lg border border-[#2d3154] text-gray-300 hover:text-white hover:border-[#3d4270] transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : null}
            {editing ? 'Update' : 'Create'}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CategoryForm;
