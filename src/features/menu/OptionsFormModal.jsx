import { useEffect, useState }         from 'react';
import { useForm }                     from 'react-hook-form';
import { X, Save, Plus, Trash2 }       from 'lucide-react';
import {
  useCreateMenuOptionMutation,
  useUpdateMenuOptionMutation,
} from '../../features/menu-management/options/optionsApi';
import { useGetBranchesQuery }         from '../../features/branches/branchesApi';
import toast                           from 'react-hot-toast';

const OptionsFormModal = ({ open, onClose, editing }) => {
  const [items, setItems] = useState([{ name: '', price: 0, isActive: true }]);

  const { data: branchData }  = useGetBranchesQuery({});
  const branches              = branchData?.data || [];

  const [create, { isLoading: creating }] = useCreateMenuOptionMutation();
  const [update, { isLoading: updating }] = useUpdateMenuOptionMutation();

  const { register, handleSubmit, reset, watch } = useForm({
    defaultValues: { type: 'single', isRequired: false, minSelect: 0, maxSelect: 1 },
  });

  useEffect(() => {
    if (editing) {
      reset({
        name:       editing.name,
        branch:     editing.branch?._id || editing.branch,
        type:       editing.type,
        isRequired: editing.isRequired,
        minSelect:  editing.minSelect || 0,
        maxSelect:  editing.maxSelect || 1,
      });
      setItems(editing.items?.length ? editing.items : [{ name: '', price: 0, isActive: true }]);
    } else {
      reset({ type: 'single', isRequired: false, minSelect: 0, maxSelect: 1 });
      setItems([{ name: '', price: 0, isActive: true }]);
    }
  }, [editing, reset]);

  const addItem    = () => setItems((p) => [...p, { name: '', price: 0, isActive: true }]);
  const removeItem = (i) => setItems((p) => p.filter((_, j) => j !== i));
  const updateItem = (i, field, val) => setItems((p) => p.map((it, j) => j === i ? { ...it, [field]: val } : it));

  const onSubmit = async (data) => {
    const payload = { ...data, items: items.filter((it) => it.name.trim()) };
    try {
      if (editing) {
        await update({ id: editing._id, ...payload }).unwrap();
        toast.success('Option updated');
      } else {
        await create(payload).unwrap();
        toast.success('Option created');
      }
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save');
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/60" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#1e2235] border border-[#3d4270] rounded-2xl shadow-2xl animate-slide-up max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2d3154] shrink-0">
          <h2 className="font-semibold text-white">{editing ? 'Edit Option' : 'Create Option'}</h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-400"><X size={16} /></button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto scrollbar-hide p-6 space-y-4">
          {/* Name */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Option Name *</label>
            <input {...register('name', { required: true })} className="menu-dark-input w-full"
              placeholder="e.g. Size, Extra Sauce, Cheese" />
          </div>

          {/* Branch */}
          <div>
            <label className="block text-xs text-gray-400 mb-1.5">Branch *</label>
            <select {...register('branch', { required: true })} className="menu-dark-input w-full">
              <option value="">-- Select Branch --</option>
              {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
            </select>
          </div>

          {/* Type & Required */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-400 mb-1.5">Selection Type</label>
              <select {...register('type')} className="menu-dark-input w-full">
                <option value="single">Single Select</option>
                <option value="multiple">Multi Select</option>
              </select>
            </div>
            <div className="flex items-end pb-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input {...register('isRequired')} type="checkbox" className="w-4 h-4 accent-orange-500" />
                <span className="text-sm text-gray-300">Required</span>
              </label>
            </div>
          </div>

          {watch('type') === 'multiple' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Min Select</label>
                <input {...register('minSelect')} type="number" min={0} className="menu-dark-input w-full" />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1.5">Max Select</label>
                <input {...register('maxSelect')} type="number" min={1} className="menu-dark-input w-full" />
              </div>
            </div>
          )}

          {/* Option Items */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs text-gray-400 font-medium">Option Items</label>
              <button type="button" onClick={addItem} className="orange-btn-outline text-xs py-1 px-2.5 flex items-center gap-1">
                <Plus size={11} /> Add Item
              </button>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2 bg-[#2d3154] rounded-lg px-3 py-2">
                  <input
                    value={item.name}
                    onChange={(e) => updateItem(idx, 'name', e.target.value)}
                    className="flex-1 bg-transparent text-sm text-gray-200 placeholder-gray-600 focus:outline-none border-b border-[#3d4270] pb-0.5"
                    placeholder="Item name..."
                  />
                  <span className="text-gray-600 text-xs shrink-0">RS</span>
                  <input
                    value={item.price}
                    onChange={(e) => updateItem(idx, 'price', parseFloat(e.target.value) || 0)}
                    type="number" step="0.01"
                    className="w-20 bg-transparent text-sm text-orange-400 placeholder-gray-600 focus:outline-none text-right border-b border-[#3d4270] pb-0.5"
                    placeholder="0.00"
                  />
                  <button type="button" onClick={() => removeItem(idx)}
                    disabled={items.length === 1}
                    className="text-gray-600 hover:text-red-400 disabled:opacity-30 p-1">
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#2d3154] flex gap-3 shrink-0">
          <button type="button" onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-[#3d4270] text-gray-400 hover:bg-[#2d3154] text-sm">
            Cancel
          </button>
          <button onClick={handleSubmit(onSubmit)} disabled={creating || updating}
            className="flex-1 orange-btn justify-center py-2.5">
            <Save size={14} /> {creating || updating ? 'Saving...' : editing ? 'Update' : 'Create'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default OptionsFormModal;