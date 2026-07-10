import { useState } from 'react';
import { Plus, Edit2, Trash2, Save, X } from 'lucide-react';
import {
  useGetTablesQuery,
  useCreateTableMutation,
  useUpdateTableMutation,
  useDeleteTableMutation,
} from '../../features/seating/tableApi';
import { useTableSocket } from '../../hooks/useTableSocket';
import Modal from '../../components/common/Modal';
import DataTable from '../../components/common/DataTable';
import StatusBadge from '../../components/common/StatusBadge';
import { useForm } from 'react-hook-form';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { useGetBranchesQuery } from '../../features/branches/branchesApi';
import { useAuth } from '../../hooks/useAuth';

const SHAPES = ['square', 'round', 'rectangle'];
const STATUSES = ['available', 'occupied', 'reserved', 'cleaning'];

const TablesPage = () => {
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);

  // Move hooks INSIDE the component
  const { isAdmin } = useAuth();
  const showBranch = isAdmin();
  const { data: branchData } = useGetBranchesQuery({}, { skip: !showBranch });
  const branches = branchData?.data || [];

  useTableSocket();

  const { data, isLoading } = useGetTablesQuery({});
  const [createTable] = useCreateTableMutation();
  const [updateTable] = useUpdateTableMutation();
  const [deleteTable] = useDeleteTableMutation();

  const tables = data?.data?.tables || [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  const openCreate = () => {
    setEditing(null);
    reset({});
    setShowModal(true);
  };

  const openEdit = (t) => {
    setEditing(t);
    reset(t);
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    try {
      if (editing) {
        await updateTable({ id: editing._id, ...data }).unwrap();
        toast.success('Table updated');
      } else {
        await createTable(data).unwrap();
        toast.success('Table created');
      }
      setShowModal(false);
      reset();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save table');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this table?')) return;
    try {
      await deleteTable(id).unwrap();
      toast.success('Table deleted');
    } catch (err) {
      toast.error(err?.data?.message || 'Cannot delete');
    }
  };

  const COLUMNS = [
    {
      key: 'name',
      title: 'Name',
      render: (v) => <span className="font-semibold text-gray-800">{v}</span>,
    },
    {
      key: 'capacity',
      title: 'Capacity',
      render: (v) => `${v} seats`,
    },
    {
      key: 'shape',
      title: 'Shape',
      render: (v) => <span className="capitalize">{v}</span>,
    },
    {
      key: 'status',
      title: 'Status',
      render: (v) => <StatusBadge status={v} />,
    },
    {
      key: 'isActive',
      title: 'Active',
      render: (v) => (
        <span
          className={`badge ${
            v ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'
          }`}
        >
          {v ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      key: 'createdAt',
      title: 'Created',
      render: (v) => (v ? format(new Date(v), 'dd MMM yyyy') : '—'),
    },
    {
      key: '_id',
      title: 'Actions',
      render: (v, row) => (
        <div className="flex gap-1">
          <button
            onClick={() => openEdit(row)}
            className="p-1.5 rounded hover:bg-blue-50 text-gray-400 hover:text-blue-600"
          >
            <Edit2 size={14} />
          </button>
          <button
            onClick={() => handleDelete(v)}
            className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500"
          >
            <Trash2 size={14} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Tables</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {tables.length} tables configured
          </p>
        </div>
        <button onClick={openCreate} className="btn-primary gap-2">
          <Plus size={16} /> Add Table
        </button>
      </div>

      <DataTable
        columns={COLUMNS}
        data={tables}
        loading={isLoading}
        emptyMessage="No tables yet — add your first table"
      />

      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Table' : 'Create Table'}
        footer={
          <>
            <button onClick={() => setShowModal(false)} className="btn-secondary">
              Cancel
            </button>
            <button onClick={handleSubmit(onSubmit)} className="btn-primary">
              <Save size={14} /> {editing ? 'Update' : 'Create'}
            </button>
          </>
        }
      >
        <div className="space-y-4">
          {/* Branch field — inside TablesPage Modal form */}
          {showBranch && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Branch *
              </label>
              <select {...register('branch')} className="input">
                <option value="">-- Select Branch --</option>
                {branches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
                  </option>
                ))}
              </select>
              {branches.length === 0 && (
                <p className="text-xs text-amber-600 mt-1">
                  ⚠ Create a branch first at <strong>/branches</strong>
                </p>
              )}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Table Name *
            </label>
            <input
              {...register('name', { required: 'Name is required' })}
              className="input"
              placeholder="e.g. Table 1, VIP-A, Bar 2"
            />
            {errors.name && (
              <p className="text-xs text-red-500 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Capacity *
              </label>
              <input
                {...register('capacity', {
                  required: true,
                  min: 1,
                  valueAsNumber: true,
                })}
                type="number"
                min={1}
                className="input"
                placeholder="4"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Shape
              </label>
              <select {...register('shape')} className="input">
                {SHAPES.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <select {...register('status')} className="input">
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s.charAt(0).toUpperCase() + s.slice(1)}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-end pb-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  {...register('isActive')}
                  type="checkbox"
                  defaultChecked
                  className="w-4 h-4 accent-primary-600"
                />
                <span className="text-sm font-medium text-gray-700">Active</span>
              </label>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default TablesPage;