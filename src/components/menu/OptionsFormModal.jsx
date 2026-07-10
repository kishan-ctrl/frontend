import { useState, useEffect } from 'react';
import { X, Loader2, Plus, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  useCreateMenuOptionMutation,
  useUpdateMenuOptionMutation,
} from '../../features/menu-management/options/optionsApi';

const OptionsFormModal = ({ open, onClose, editing }) => {
  const [formData, setFormData] = useState({
    name: '',
    isRequired: false,
    items: [],
  });
  const [itemInput, setItemInput] = useState('');
  const [createOption, { isLoading: isCreating }] = useCreateMenuOptionMutation();
  const [updateOption, { isLoading: isUpdating }] = useUpdateMenuOptionMutation();

  useEffect(() => {
    if (editing) {
      setFormData({
        name: editing.name || '',
        isRequired: editing.isRequired || false,
        items: editing.items || [],
      });
    } else {
      setFormData({
        name: '',
        isRequired: false,
        items: [],
      });
    }
    setItemInput('');
  }, [editing, open]);

  const handleAddItem = () => {
    if (!itemInput.trim()) {
      toast.error('Item name cannot be empty');
      return;
    }

    const newItem = {
      id: Math.random().toString(36).substr(2, 9),
      name: itemInput,
    };

    setFormData({
      ...formData,
      items: [...formData.items, newItem],
    });
    setItemInput('');
  };

  const handleRemoveItem = (id) => {
    setFormData({
      ...formData,
      items: formData.items.filter((item) => item.id !== id),
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Option name is required');
      return;
    }

    if (formData.items.length === 0) {
      toast.error('Add at least one item');
      return;
    }

    try {
      const payload = {
        name: formData.name,
        isRequired: formData.isRequired,
        items: formData.items.map((item) => ({ name: item.name })),
      };

      if (editing) {
        await updateOption({ id: editing._id, ...payload }).unwrap();
        toast.success('Option updated');
      } else {
        await createOption(payload).unwrap();
        toast.success('Option created');
      }
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Operation failed');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#1e2235] rounded-lg shadow-xl border border-[#2d3154]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2d3154]">
          <h2 className="text-base font-semibold text-white">
            {editing ? 'Edit Option' : 'Create Option'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-400 hover:text-gray-300">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4 max-h-[70vh] overflow-y-auto">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Option Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50"
              placeholder="e.g., Size, Color, etc."
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isRequired"
              checked={formData.isRequired}
              onChange={(e) => setFormData({ ...formData, isRequired: e.target.checked })}
              className="rounded bg-[#252f45] border-[#2d3154]"
            />
            <label htmlFor="isRequired" className="text-sm text-gray-300">
              This option is required
            </label>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Items *</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                value={itemInput}
                onChange={(e) => setItemInput(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddItem();
                  }
                }}
                className="flex-1 px-4 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50"
                placeholder="Enter item name"
              />
              <button
                type="button"
                onClick={handleAddItem}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors flex items-center gap-1"
              >
                <Plus size={16} />
                Add
              </button>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto">
              {formData.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between px-3 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg"
                >
                  <span className="text-sm text-gray-300">{item.name}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(item.id)}
                    className="p-1 text-gray-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 rounded-lg border border-[#2d3154] text-gray-300 hover:text-white hover:border-[#3d4270] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating || isUpdating}
              className="flex-1 px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
            >
              {isCreating || isUpdating ? <Loader2 size={16} className="animate-spin" /> : null}
              {editing ? 'Update' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OptionsFormModal;
