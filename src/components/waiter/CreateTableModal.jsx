import { useForm }          from 'react-hook-form';
import { Save }             from 'lucide-react';
import Modal                from '../common/Modal';
import { useCreateTableMutation }   from '../../features/seating/tableApi';
import { useGetBranchesQuery }      from '../../features/branches/branchesApi';
import { useAuth }                  from '../../hooks/useAuth';
import toast                from 'react-hot-toast';

const CreateTableModal = ({ open, onClose, onCreated }) => {
  const { user, isAdmin }  = useAuth();
  const showBranch         = isAdmin(); // SA and Admin see branch picker

  const [createTable, { isLoading }] = useCreateTableMutation();

  const { data: branchData } = useGetBranchesQuery({}, { skip: !showBranch });
  const branches = branchData?.data || [];

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: {
      capacity: 4,
      shape:    'square',
      isActive: true,
      branch:   user?.branch?._id || '',
    },
  });

  const onSubmit = async (data) => {
    try {
      await createTable(data).unwrap();
      toast.success('Table created');
      reset();
      onCreated();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to create table');
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add New Table"
      footer={
        <>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSubmit(onSubmit)} disabled={isLoading} className="btn-primary">
            <Save size={14} /> {isLoading ? 'Creating...' : 'Create Table'}
          </button>
        </>
      }
    >
      <div className="space-y-4">

        {/* Branch selector — shown to SA/Admin who have no branch */}
        {showBranch && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Branch {branches.length === 0 ? '— no branches yet, create one first' : '*'}
            </label>
            <select
              {...register('branch', { required: branches.length > 0 ? 'Branch is required' : false })}
              className="input"
            >
              <option value="">-- Select Branch --</option>
              {branches.map((b) => (
                <option key={b._id} value={b._id}>{b.name}</option>
              ))}
            </select>
            {errors.branch && (
              <p className="text-xs text-red-500 mt-1">{errors.branch.message}</p>
            )}
            {branches.length === 0 && (
              <p className="text-xs text-amber-600 mt-1">
                ⚠ Go to <strong>/branches</strong> first and create a branch, then come back to add tables.
              </p>
            )}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Table Name *</label>
          <input
            {...register('name', { required: 'Table name is required' })}
            className="input"
            placeholder="e.g. Table 1, VIP-A, Terrace 3"
            autoFocus
          />
          {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Capacity *</label>
            <input
              {...register('capacity', { required: true, min: 1, valueAsNumber: true })}
              type="number"
              min={1}
              className="input"
              placeholder="4"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Shape</label>
            <select {...register('shape')} className="input">
              <option value="square">Square</option>
              <option value="round">Round</option>
              <option value="rectangle">Rectangle</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            {...register('isActive')}
            type="checkbox"
            id="isActive"
            defaultChecked
            className="w-4 h-4 accent-primary-600"
          />
          <label htmlFor="isActive" className="text-sm font-medium text-gray-700 cursor-pointer">
            Active (visible on floor plan)
          </label>
        </div>
      </div>
    </Modal>
  );
};

export default CreateTableModal;