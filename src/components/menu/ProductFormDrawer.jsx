import { useEffect, useState, useRef } from 'react';
import { useForm, useFieldArray }       from 'react-hook-form';
import { zodResolver }                  from '@hookform/resolvers/zod';
import { z }                            from 'zod';
import { X, Save, Plus, Trash2, Upload, Star } from 'lucide-react';
import {
  useCreateProductMutation,
  useUpdateProductMutation,
} from '../../features/menu-management/products/productsApi';
import { useGetMenusQuery }            from '../../features/menu-management/menus/menusApi';
import { useGetCategoriesQuery }       from '../../features/menu-management/categories/categoriesApi';
import { useGetBranchesQuery }         from '../../features/branches/branchesApi';
import toast                           from 'react-hot-toast';
import { clsx }                        from 'clsx';

const schema = z.object({
  name:            z.string().min(1, 'Name required'),
  price:           z.coerce.number().min(0, 'Price must be positive'),
  cost:            z.coerce.number().min(0).optional(),
  description:     z.string().optional(),
  sku:             z.string().optional(),
  barcode:         z.string().optional(),
  preparationTime: z.coerce.number().min(0).optional(),
  calories:        z.coerce.number().min(0).optional(),
  allergens:       z.string().optional(),
  ingredients:     z.string().optional(),
  branch:          z.string().min(1, 'Branch required'),
  menu:            z.string().min(1, 'Menu required'),
  category:        z.string().optional(),
  vatRate:         z.coerce.number().min(0).max(100).optional(),
  isFeatured:      z.boolean().optional(),
  isActive:        z.boolean().optional(),
  taxable:         z.boolean().optional(),
});

const DAYS = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];

const ProductFormDrawer = ({ open, onClose, editing }) => {
  const [images,       setImages]       = useState([]);
  const [imageFiles,   setImageFiles]   = useState([]);
  const [activeTab,    setActiveTab]    = useState('basic');
  const [variants,     setVariants]     = useState([]);
  const [availability, setAvailability] = useState(
    Object.fromEntries(DAYS.map((d) => [d, true]))
  );
  const fileRef = useRef();

  const { data: branchData } = useGetBranchesQuery({});
  const { data: menusData }  = useGetMenusQuery({});
  const branches             = branchData?.data || [];
  const menus                = menusData?.data  || [];

  const {
    register, handleSubmit, reset, watch, formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { isActive: true, taxable: true, vatRate: 15, isFeatured: false },
  });

  const selectedMenu   = watch('menu');
  const { data: catsData } = useGetCategoriesQuery(
    { menu: selectedMenu }, { skip: !selectedMenu }
  );
  const categories = catsData?.data?.categories || [];

  const [createProduct, { isLoading: creating }] = useCreateProductMutation();
  const [updateProduct, { isLoading: updating }] = useUpdateProductMutation();

  useEffect(() => {
    if (editing) {
      reset({
        name:            editing.name,
        price:           editing.price,
        cost:            editing.cost || 0,
        description:     editing.description || '',
        sku:             editing.sku || '',
        barcode:         editing.barcode || '',
        preparationTime: editing.preparationTime || 0,
        calories:        editing.calories || '',
        allergens:       editing.allergens?.join(', ') || '',
        ingredients:     editing.ingredients || '',
        branch:          editing.branch?._id   || editing.branch   || '',
        menu:            editing.menu?._id     || editing.menu     || '',
        category:        editing.category?._id || editing.category || '',
        vatRate:         editing.vatRate  || 15,
        isFeatured:      editing.isFeatured || false,
        isActive:        editing.isActive !== false,
        taxable:         editing.taxable  !== false,
      });
      setImages(editing.images || []);
      setVariants(editing.variants || []);
      if (editing.availability) setAvailability(editing.availability);
    } else {
      reset({ isActive: true, taxable: true, vatRate: 15, isFeatured: false, price: 0, cost: 0 });
      setImages([]); setImageFiles([]); setVariants([]);
      setAvailability(Object.fromEntries(DAYS.map((d) => [d, true])));
    }
  }, [editing, reset]);

  const handleImageAdd = (e) => {
    const files = Array.from(e.target.files);
    const previews = files.map((f, i) => ({
      url:      URL.createObjectURL(f),
      isPrimary:images.length === 0 && i === 0,
      isNew:    true,
      file:     f,
    }));
    setImages((prev) => [...prev, ...previews]);
    setImageFiles((prev) => [...prev, ...files]);
  };

  const removeImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
    setImageFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const setPrimary = (idx) => {
    setImages((prev) => prev.map((img, i) => ({ ...img, isPrimary: i === idx })));
  };

  const addVariant = () => setVariants((prev) => [...prev, { name: '', price: 0, cost: 0, sku: '' }]);
  const removeVariant = (idx) => setVariants((prev) => prev.filter((_, i) => i !== idx));
  const updateVariant = (idx, field, val) => {
    setVariants((prev) => prev.map((v, i) => i === idx ? { ...v, [field]: val } : v));
  };

  const onSubmit = async (data) => {
    try {
      const formData = new FormData();

      // Append all fields
      Object.entries(data).forEach(([k, v]) => {
        if (v !== undefined && v !== '') formData.append(k, v);
      });

      // Images
      imageFiles.forEach((f) => formData.append('images', f));

      // Variants & availability as JSON
      formData.append('variants',    JSON.stringify(variants));
      formData.append('availability',JSON.stringify(availability));

      if (data.allergens) {
        formData.set('allergens', JSON.stringify(
          data.allergens.split(',').map((a) => a.trim()).filter(Boolean)
        ));
      }

      if (editing) {
        await updateProduct({ id: editing._id, ...Object.fromEntries(formData) }).unwrap();
        toast.success('Product updated');
      } else {
        await createProduct(formData).unwrap();
        toast.success('Product created');
      }
      onClose();
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to save product');
    }
  };

  const TABS = [
    { key: 'basic',     label: 'Basic' },
    { key: 'details',   label: 'Details' },
    { key: 'variants',  label: 'Variants' },
    { key: 'avail',     label: 'Availability' },
    { key: 'images',    label: 'Images' },
  ];

  if (!open) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />

      {/* Drawer */}
      <div className="fixed right-0 top-0 h-full w-full max-w-2xl bg-[#1a1d2e] border-l border-[#2d3154] z-50 flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#2d3154] shrink-0">
          <h2 className="font-bold text-white text-base">
            {editing ? `Edit: ${editing.name}` : 'Create Product'}
          </h2>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-[#2d3154] text-gray-400">
            <X size={18} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-[#2d3154] shrink-0 px-6">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={clsx(
                'py-3 px-4 text-xs font-medium border-b-2 transition-colors',
                activeTab === tab.key
                  ? 'border-orange-500 text-orange-400'
                  : 'border-transparent text-gray-500 hover:text-gray-300'
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Form Content */}
        <form onSubmit={handleSubmit(onSubmit)} className="flex-1 overflow-y-auto scrollbar-hide">
          <div className="p-6 space-y-4">

            {/* ── BASIC TAB ─────────────────────────────── */}
            {activeTab === 'basic' && (
              <div className="space-y-4">
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Product Name *</label>
                  <input {...register('name')} className="menu-dark-input w-full" placeholder="e.g. Grilled Chicken" />
                  {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Price (RS) *</label>
                    <input {...register('price')} type="number" step="0.01" className="menu-dark-input w-full" placeholder="0.00" />
                    {errors.price && <p className="text-xs text-red-400 mt-1">{errors.price.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Cost (RS)</label>
                    <input {...register('cost')} type="number" step="0.01" className="menu-dark-input w-full" placeholder="0.00" />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Description</label>
                  <textarea {...register('description')} rows={3}
                    className="menu-dark-input w-full resize-none"
                    placeholder="Product description..." />
                </div>

                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Branch *</label>
                  <select {...register('branch')} className="menu-dark-input w-full">
                    <option value="">-- Select Branch --</option>
                    {branches.map((b) => <option key={b._id} value={b._id}>{b.name}</option>)}
                  </select>
                  {errors.branch && <p className="text-xs text-red-400 mt-1">{errors.branch.message}</p>}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Menu *</label>
                    <select {...register('menu')} className="menu-dark-input w-full">
                      <option value="">-- Select Menu --</option>
                      {menus.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
                    </select>
                    {errors.menu && <p className="text-xs text-red-400 mt-1">{errors.menu.message}</p>}
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Category</label>
                    <select {...register('category')} className="menu-dark-input w-full">
                      <option value="">-- Select Category --</option>
                      {categories.map((c) => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'isActive',   label: 'Active'   },
                    { id: 'taxable',    label: 'Taxable'  },
                    { id: 'isFeatured', label: 'Featured' },
                  ].map(({ id, label }) => (
                    <label key={id} className="flex items-center gap-2 cursor-pointer bg-[#2d3154] rounded-lg px-3 py-2.5">
                      <input {...register(id)} type="checkbox" className="w-4 h-4 accent-orange-500" />
                      <span className="text-xs text-gray-300">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* ── DETAILS TAB ───────────────────────────── */}
            {activeTab === 'details' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">SKU</label>
                    <input {...register('sku')} className="menu-dark-input w-full font-mono text-xs" placeholder="AUTO-001" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Barcode</label>
                    <input {...register('barcode')} className="menu-dark-input w-full font-mono text-xs" placeholder="1234567890" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Prep Time (min)</label>
                    <input {...register('preparationTime')} type="number" className="menu-dark-input w-full" placeholder="15" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Calories (kcal)</label>
                    <input {...register('calories')} type="number" className="menu-dark-input w-full" placeholder="350" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">VAT Rate (%)</label>
                    <input {...register('vatRate')} type="number" className="menu-dark-input w-full" placeholder="15" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Allergens (comma separated)</label>
                  <input {...register('allergens')} className="menu-dark-input w-full"
                    placeholder="gluten, dairy, nuts..." />
                </div>
                <div>
                  <label className="block text-xs text-gray-400 mb-1.5">Ingredients</label>
                  <textarea {...register('ingredients')} rows={4}
                    className="menu-dark-input w-full resize-none"
                    placeholder="List of ingredients..." />
                </div>
              </div>
            )}

            {/* ── VARIANTS TAB ──────────────────────────── */}
            {activeTab === 'variants' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-300 font-medium">Product Variants</p>
                  <button type="button" onClick={addVariant} className="orange-btn text-xs py-1.5 px-3">
                    <Plus size={12} /> Add Variant
                  </button>
                </div>

                {variants.length === 0 ? (
                  <div className="text-center py-8 text-gray-600 text-sm border-2 border-dashed border-[#3d4270] rounded-xl">
                    No variants — product has a single price
                  </div>
                ) : (
                  <div className="space-y-3">
                    {variants.map((v, idx) => (
                      <div key={idx} className="bg-[#2d3154] rounded-xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-medium text-gray-300">Variant {idx + 1}</p>
                          <button type="button" onClick={() => removeVariant(idx)}
                            className="text-red-400 hover:text-red-300 p-1">
                            <Trash2 size={13} />
                          </button>
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="text-xs text-gray-500 mb-1 block">Name *</label>
                            <input
                              value={v.name}
                              onChange={(e) => updateVariant(idx, 'name', e.target.value)}
                              className="menu-dark-input w-full text-xs"
                              placeholder="e.g. Large"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-500 mb-1 block">Price (RS)</label>
                            <input
                              value={v.price}
                              onChange={(e) => updateVariant(idx, 'price', parseFloat(e.target.value) || 0)}
                              type="number" step="0.01"
                              className="menu-dark-input w-full text-xs"
                              placeholder="0.00"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-500 mb-1 block">SKU</label>
                            <input
                              value={v.sku}
                              onChange={(e) => updateVariant(idx, 'sku', e.target.value)}
                              className="menu-dark-input w-full text-xs font-mono"
                              placeholder="SKU-LG"
                            />
                          </div>
                          <div>
                            <label className="text-xs text-gray-500 mb-1 block">Cost</label>
                            <input
                              value={v.cost}
                              onChange={(e) => updateVariant(idx, 'cost', parseFloat(e.target.value) || 0)}
                              type="number" step="0.01"
                              className="menu-dark-input w-full text-xs"
                              placeholder="0.00"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── AVAILABILITY TAB ──────────────────────── */}
            {activeTab === 'avail' && (
              <div className="space-y-4">
                <p className="text-sm text-gray-300 font-medium">Weekly Availability</p>
                <div className="grid grid-cols-2 gap-3">
                  {DAYS.map((day) => (
                    <label key={day}
                      className="flex items-center justify-between bg-[#2d3154] rounded-xl px-4 py-3 cursor-pointer hover:bg-[#3d4270] transition-colors"
                    >
                      <span className="text-sm text-gray-300 capitalize">{day}</span>
                      <div
                        onClick={() => setAvailability((prev) => ({ ...prev, [day]: !prev[day] }))}
                        className={clsx(
                          'w-10 h-5 rounded-full relative transition-colors cursor-pointer',
                          availability[day] ? 'bg-orange-500' : 'bg-[#1a1d2e]'
                        )}
                      >
                        <span className={clsx(
                          'absolute top-0.5 w-4 h-4 rounded-full bg-white transition-transform shadow',
                          availability[day] ? 'left-5' : 'left-0.5'
                        )} />
                      </div>
                    </label>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">Start Time</label>
                    <input type="time" className="menu-dark-input w-full" />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-400 mb-1.5">End Time</label>
                    <input type="time" className="menu-dark-input w-full" />
                  </div>
                </div>
              </div>
            )}

            {/* ── IMAGES TAB ────────────────────────────── */}
            {activeTab === 'images' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <p className="text-sm text-gray-300 font-medium">Product Images</p>
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="orange-btn text-xs py-1.5 px-3"
                  >
                    <Upload size={12} /> Upload Images
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={handleImageAdd}
                  />
                </div>

                {images.length === 0 ? (
                  <div
                    onClick={() => fileRef.current?.click()}
                    className="border-2 border-dashed border-[#3d4270] rounded-xl h-48 flex flex-col items-center justify-center text-gray-600 cursor-pointer hover:border-orange-500 transition-colors gap-2"
                  >
                    <Upload size={32} />
                    <p className="text-sm">Click to upload product images</p>
                    <p className="text-xs">PNG, JPG, WEBP up to 5MB each</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-3">
                    {images.map((img, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden aspect-square border border-[#3d4270]">
                        <img
                          src={img.url || img}
                          alt={`product-${idx}`}
                          className="w-full h-full object-cover"
                        />
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <button type="button" onClick={() => setPrimary(idx)}
                            title="Set as primary"
                            className={clsx('p-1.5 rounded-full', img.isPrimary ? 'bg-orange-500' : 'bg-white/20 hover:bg-orange-500/80')}>
                            <Star size={12} className="text-white" />
                          </button>
                          <button type="button" onClick={() => removeImage(idx)}
                            className="p-1.5 rounded-full bg-red-500/80 hover:bg-red-500">
                            <Trash2 size={12} className="text-white" />
                          </button>
                        </div>
                        {/* Primary badge */}
                        {img.isPrimary && (
                          <span className="absolute top-1.5 left-1.5 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-md font-medium">
                            Primary
                          </span>
                        )}
                      </div>
                    ))}
                    {/* Add more */}
                    <div
                      onClick={() => fileRef.current?.click()}
                      className="aspect-square border-2 border-dashed border-[#3d4270] rounded-xl flex flex-col items-center justify-center text-gray-600 cursor-pointer hover:border-orange-500 transition-colors gap-1"
                    >
                      <Plus size={20} />
                      <span className="text-xs">Add More</span>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </form>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#2d3154] flex gap-3 shrink-0 bg-[#1a1d2e]">
          <button type="button" onClick={onClose}
            className="flex-1 py-2.5 rounded-lg border border-[#3d4270] text-gray-400 hover:bg-[#2d3154] text-sm transition-colors">
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSubmit(onSubmit)}
            disabled={creating || updating}
            className="flex-1 orange-btn justify-center py-2.5"
          >
            <Save size={14} />
            {creating || updating ? 'Saving...' : editing ? 'Update Product' : 'Create Product'}
          </button>
        </div>
      </div>
    </>
  );
};

export default ProductFormDrawer;