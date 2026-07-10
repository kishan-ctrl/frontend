import { useState, useEffect } from 'react';
import { X, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  useCreateOnlineMenuMutation,
  useUpdateOnlineMenuMutation,
} from '../../features/menu-management/online-menus/onlineMenusApi';
import { useGetMenusQuery } from '../../features/menu-management/menus/menusApi';
import { useGetBranchesQuery } from '../../features/branches/branchesApi';

const OnlineMenuFormModal = ({ open, onClose, editing }) => {
  const [formData, setFormData] = useState({ name: '', menu: '', branch: '', slug: '' });
  const [createOM, { isLoading: isCreating }] = useCreateOnlineMenuMutation();
  const [updateOM, { isLoading: isUpdating }] = useUpdateOnlineMenuMutation();
  const { data: menusData } = useGetMenusQuery();
  const { data: branchesData } = useGetBranchesQuery();

  const menus = menusData?.data || [];
  const branches = branchesData?.data || [];

  useEffect(() => {
    if (editing) {
      setFormData({
        name: editing.name || '',
        menu: editing.menu?._id || '',
        branch: editing.branch?._id || '',
        slug: editing.slug || '',
      });
    } else {
      setFormData({ name: '', menu: '', branch: '', slug: '' });
    }
  }, [editing, open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.menu || !formData.slug.trim()) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      if (editing) {
        await updateOM({ id: editing._id, ...formData }).unwrap();
        toast.success('Online menu updated');
      } else {
        await createOM(formData).unwrap();
        toast.success('Online menu created');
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
            {editing ? 'Edit Online Menu' : 'Create Online Menu'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-400 hover:text-gray-300">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Name *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50"
              placeholder="Enter online menu name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Menu *</label>
            <select
              value={formData.menu}
              onChange={(e) => setFormData({ ...formData, menu: e.target.value })}
              className="w-full px-4 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg text-white focus:outline-none focus:border-orange-500/50"
            >
              <option value="">Select a menu</option>
              {menus.map((m) => (
                <option key={m._id} value={m._id}>{m.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Branch</label>
            <select
              value={formData.branch}
              onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
              className="w-full px-4 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg text-white focus:outline-none focus:border-orange-500/50"
            >
              <option value="">Select a branch</option>
              {branches.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-300 mb-1">Slug *</label>
            <input
              type="text"
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              className="w-full px-4 py-2 bg-[#252f45] border border-[#2d3154] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-orange-500/50"
              placeholder="Enter unique slug"
            />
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

export default OnlineMenuFormModal;
