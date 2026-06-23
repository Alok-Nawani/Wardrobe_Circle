import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../services/api.js';
import useAuthStore from '../store/authStore.js';

const STEPS = ['Details', 'Pricing', 'Photos', 'Location'];

const CATEGORIES = ['Ethnic Wear', 'Western Wear', 'Formal Wear', 'Activewear', 'Accessories'];
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Free Size'];
const CONDITIONS = ['New with tags', 'Like new', 'Good', 'Fair'];
const OCCASIONS = ['Wedding', 'Festival', 'Party', 'Formal', 'Casual', 'Sports', 'Ethnic', 'Luxury'];
const COLORS = ['Black', 'White', 'Navy Blue', 'Royal Blue', 'Sky Blue', 'Red', 'Maroon', 'Green', 'Pine Green', 'Gold', 'Beige', 'Cream', 'Pink', 'Olive', 'Yellow'];

export default function CreateListingPage() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    brand: '',
    size: '',
    condition: '',
    occasion: [],
    color: [],
    tags: '',
    listingType: 'rent',
    rentalPriceDaily: '',
    rentalPriceWeekly: '',
    rentalPriceMonthly: '',
    securityDeposit: '',
    sellingPrice: '',
    address: '',
    images: [],
    imageFiles: [],
  });

  const update = (field, value) => setForm(p => ({ ...p, [field]: value }));

  const toggleMulti = (field, value) => {
    setForm(p => ({
      ...p,
      [field]: p[field].includes(value)
        ? p[field].filter(v => v !== value)
        : [...p[field], value],
    }));
  };

  const handleImagePick = (e) => {
    const files = Array.from(e.target.files).slice(0, 6 - form.images.length);
    const newPreviews = files.map(f => URL.createObjectURL(f));
    setForm(p => ({
      ...p,
      images: [...p.images, ...newPreviews],
      imageFiles: [...p.imageFiles, ...files],
    }));
  };

  const removeImage = (idx) => {
    setForm(p => ({
      ...p,
      images: p.images.filter((_, i) => i !== idx),
      imageFiles: p.imageFiles.filter((_, i) => i !== idx),
    }));
  };

  const canProceed = () => {
    if (step === 0) return form.title && form.category && form.size && form.condition;
    if (step === 1) return form.listingType === 'sell'
      ? !!form.sellingPrice
      : !!form.rentalPriceDaily;
    if (step === 2) return form.images.length > 0;
    if (step === 3) return !!form.address;
    return true;
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const fd = new FormData();
      Object.entries({
        title:       form.title,
        description: form.description,
        category:    form.category,
        brand:       form.brand,
        size:        form.size,
        condition:   form.condition,
        occasion:    JSON.stringify(form.occasion),
        color:       JSON.stringify(form.color),
        tags:        form.tags,
        listingType: form.listingType,
        address:     form.address,
        rentalPrice: JSON.stringify({
          daily:   Number(form.rentalPriceDaily) || 0,
          weekly:  Number(form.rentalPriceWeekly) || 0,
          monthly: Number(form.rentalPriceMonthly) || 0,
          deposit: Number(form.securityDeposit) || 0,
        }),
        sellingPrice: form.sellingPrice || undefined,
      }).forEach(([k, v]) => v !== undefined && fd.append(k, v));

      form.imageFiles.forEach(f => fd.append('images', f));

      const { data } = await api.post('/listings', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('🎉 Listing created successfully!');
      navigate(`/listings/${data.data._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create listing');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container py-8 max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl">List an Item</h1>
        <p className="text-white/50 mt-1">Earn money by renting or selling your fashion pieces</p>
      </div>

      {/* Step progress */}
      <div className="flex items-center gap-0 mb-8">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                  i < step
                    ? 'bg-brand-500 text-white'
                    : i === step
                    ? 'bg-brand-500/20 text-brand-400 border-2 border-brand-500'
                    : 'bg-white/5 text-white/30 border border-white/10'
                }`}
              >
                {i < step ? '✓' : i + 1}
              </div>
              <span className={`text-xs mt-1 font-medium ${i === step ? 'text-brand-400' : 'text-white/30'}`}>{s}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`flex-1 h-0.5 mx-2 mb-5 ${i < step ? 'bg-brand-500' : 'bg-white/10'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <div className="glass-card p-6 md:p-8 animate-slide-up">

        {/* STEP 0: Details */}
        {step === 0 && (
          <div className="space-y-5">
            <h2 className="font-display font-semibold text-xl mb-4">Item Details</h2>

            <div>
              <label className="block text-sm text-white/60 mb-1.5">Item Title *</label>
              <input
                id="cl-title"
                type="text"
                className="input-field"
                placeholder="e.g. Royal Blue Banarasi Sherwani"
                value={form.title}
                onChange={e => update('title', e.target.value)}
                maxLength={80}
              />
              <p className="text-white/25 text-xs mt-1">{form.title.length}/80</p>
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-1.5">Description</label>
              <textarea
                id="cl-description"
                className="input-field resize-none"
                rows={3}
                placeholder="Describe the item, its story, any special details..."
                value={form.description}
                onChange={e => update('description', e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-white/60 mb-1.5">Category *</label>
                <select
                  id="cl-category"
                  className="input-field"
                  value={form.category}
                  onChange={e => update('category', e.target.value)}
                >
                  <option value="">Select…</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1.5">Brand</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g. Manyavar, Zara…"
                  value={form.brand}
                  onChange={e => update('brand', e.target.value)}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-white/60 mb-1.5">Size *</label>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => update('size', s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        form.size === s
                          ? 'bg-brand-500 text-white'
                          : 'bg-white/8 text-white/60 hover:bg-white/15'
                      }`}
                    >{s}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-sm text-white/60 mb-1.5">Condition *</label>
                <div className="flex flex-col gap-2">
                  {CONDITIONS.map(c => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => update('condition', c)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium text-left transition-all ${
                        form.condition === c
                          ? 'bg-brand-500 text-white'
                          : 'bg-white/8 text-white/60 hover:bg-white/15'
                      }`}
                    >{c}</button>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-2">Occasions</label>
              <div className="flex flex-wrap gap-2">
                {OCCASIONS.map(o => (
                  <button
                    key={o}
                    type="button"
                    onClick={() => toggleMulti('occasion', o)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      form.occasion.includes(o)
                        ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40'
                        : 'bg-white/8 text-white/50 border border-transparent hover:border-white/20'
                    }`}
                  >{o}</button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm text-white/60 mb-2">Colors</label>
              <div className="flex flex-wrap gap-2">
                {COLORS.map(c => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => toggleMulti('color', c)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                      form.color.includes(c)
                        ? 'bg-brand-500/20 text-brand-300 border border-brand-500/40'
                        : 'bg-white/8 text-white/50 border border-transparent hover:border-white/20'
                    }`}
                  >{c}</button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* STEP 1: Pricing */}
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-display font-semibold text-xl mb-4">Pricing</h2>

            {/* Listing type toggle */}
            <div className="flex gap-2 p-1 bg-white/5 rounded-xl">
              {['rent', 'sell', 'both'].map(t => (
                <button
                  key={t}
                  onClick={() => update('listingType', t)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                    form.listingType === t
                      ? 'bg-brand-500 text-white shadow-brand'
                      : 'text-white/50 hover:text-white'
                  }`}
                >{t === 'both' ? 'Rent + Sell' : t.charAt(0).toUpperCase() + t.slice(1)}</button>
              ))}
            </div>

            {(form.listingType === 'rent' || form.listingType === 'both') && (
              <div className="space-y-4 p-4 rounded-xl bg-white/3 border border-white/8">
                <p className="text-sm font-medium text-white/70">Rental Pricing</p>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { label: 'Daily *', field: 'rentalPriceDaily', hint: '/day' },
                    { label: 'Weekly', field: 'rentalPriceWeekly', hint: '/week' },
                    { label: 'Monthly', field: 'rentalPriceMonthly', hint: '/month' },
                  ].map(({ label, field, hint }) => (
                    <div key={field}>
                      <label className="block text-xs text-white/50 mb-1.5">{label}</label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">₹</span>
                        <input
                          type="number"
                          className="input-field pl-7"
                          placeholder="0"
                          value={form[field]}
                          onChange={e => update(field, e.target.value)}
                        />
                      </div>
                      <span className="text-white/25 text-xs">{hint}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <label className="block text-xs text-white/50 mb-1.5">Security Deposit</label>
                  <div className="relative w-40">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">₹</span>
                    <input
                      type="number"
                      className="input-field pl-7"
                      placeholder="0"
                      value={form.securityDeposit}
                      onChange={e => update('securityDeposit', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}

            {(form.listingType === 'sell' || form.listingType === 'both') && (
              <div className="p-4 rounded-xl bg-white/3 border border-white/8">
                <p className="text-sm font-medium text-white/70 mb-3">Selling Price</p>
                <div className="relative w-48">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/40 text-sm">₹</span>
                  <input
                    type="number"
                    className="input-field pl-7"
                    placeholder="0"
                    value={form.sellingPrice}
                    onChange={e => update('sellingPrice', e.target.value)}
                  />
                </div>
              </div>
            )}

            {/* Estimated earnings */}
            {form.rentalPriceDaily && (
              <div className="p-4 rounded-xl bg-brand-500/10 border border-brand-500/20">
                <p className="text-sm font-medium text-brand-300 mb-2">💰 Estimated Monthly Earnings</p>
                <div className="grid grid-cols-3 gap-3 text-center">
                  {[
                    { label: '5 rentals/mo', earn: Math.round(Number(form.rentalPriceDaily) * 3 * 5 * 0.85) },
                    { label: '10 rentals/mo', earn: Math.round(Number(form.rentalPriceDaily) * 3 * 10 * 0.85) },
                    { label: '20 rentals/mo', earn: Math.round(Number(form.rentalPriceDaily) * 3 * 20 * 0.85) },
                  ].map(({ label, earn }) => (
                    <div key={label} className="bg-white/5 rounded-lg py-2">
                      <p className="text-brand-300 font-bold text-lg">₹{earn.toLocaleString('en-IN')}</p>
                      <p className="text-white/40 text-xs">{label}</p>
                    </div>
                  ))}
                </div>
                <p className="text-white/30 text-xs mt-2">*After 15% platform fee. Assumes 3-day avg rental.</p>
              </div>
            )}
          </div>
        )}

        {/* STEP 2: Photos */}
        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-display font-semibold text-xl mb-4">Photos</h2>
            <p className="text-white/50 text-sm">Upload up to 6 photos. First photo will be the cover image.</p>

            {/* Image grid */}
            <div className="grid grid-cols-3 gap-3">
              {form.images.map((src, i) => (
                <div key={i} className="relative aspect-square group">
                  <img src={src} alt="" className="w-full h-full object-cover rounded-xl" />
                  {i === 0 && (
                    <span className="absolute top-2 left-2 bg-brand-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                      Cover
                    </span>
                  )}
                  <button
                    onClick={() => removeImage(i)}
                    className="absolute top-2 right-2 w-6 h-6 bg-red-500 rounded-full text-white text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {form.images.length < 6 && (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="aspect-square rounded-xl border-2 border-dashed border-white/20 hover:border-brand-500/50 hover:bg-brand-500/5 transition-all flex flex-col items-center justify-center gap-2 text-white/40 hover:text-brand-400"
                >
                  <span className="text-2xl">+</span>
                  <span className="text-xs">Add Photo</span>
                </button>
              )}
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleImagePick}
            />

            <button
              onClick={() => fileInputRef.current?.click()}
              className="btn-secondary w-full gap-2"
            >
              📷 Choose Photos from Library
            </button>

            <div className="p-3 rounded-lg bg-white/3 border border-white/8 text-xs text-white/40 space-y-1">
              <p>• Use natural lighting for best results</p>
              <p>• Show the item from multiple angles</p>
              <p>• Include any tags or labels for authenticity</p>
            </div>
          </div>
        )}

        {/* STEP 3: Location */}
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="font-display font-semibold text-xl mb-4">Location</h2>
            <p className="text-white/50 text-sm">Where can renters pick up this item?</p>

            <div>
              <label className="block text-sm text-white/60 mb-1.5">Pickup Address *</label>
              <textarea
                id="cl-address"
                className="input-field resize-none"
                rows={2}
                placeholder="Enter your full address (neighbourhood, city)"
                value={form.address}
                onChange={e => update('address', e.target.value)}
              />
            </div>

            <button
              onClick={() => {
                if (!navigator.geolocation) return;
                navigator.geolocation.getCurrentPosition(pos => {
                  update('address', `Lat: ${pos.coords.latitude.toFixed(4)}, Lng: ${pos.coords.longitude.toFixed(4)}`);
                  toast.success('Location detected!');
                }, () => toast.error('Could not get location'));
              }}
              className="btn-secondary gap-2"
            >
              📍 Use My Current Location
            </button>

            {/* Summary card */}
            <div className="p-4 rounded-xl bg-white/3 border border-white/8 space-y-2">
              <p className="text-sm font-medium text-white/70 mb-3">📋 Listing Summary</p>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <span className="text-white/40">Title:</span>
                <span className="text-white/80 font-medium truncate">{form.title || '—'}</span>
                <span className="text-white/40">Category:</span>
                <span className="text-white/80">{form.category || '—'}</span>
                <span className="text-white/40">Size:</span>
                <span className="text-white/80">{form.size || '—'}</span>
                <span className="text-white/40">Daily Rate:</span>
                <span className="text-white/80">{form.rentalPriceDaily ? `₹${form.rentalPriceDaily}` : '—'}</span>
                <span className="text-white/40">Photos:</span>
                <span className="text-white/80">{form.images.length} uploaded</span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 mt-6">
        {step > 0 && (
          <button onClick={() => setStep(s => s - 1)} className="btn-secondary flex-1">
            ← Back
          </button>
        )}
        {step < STEPS.length - 1 ? (
          <button
            onClick={() => setStep(s => s + 1)}
            disabled={!canProceed()}
            className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Continue →
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={loading || !canProceed()}
            className="btn-primary flex-1 disabled:opacity-40"
          >
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Publishing…
              </span>
            ) : '🚀 Publish Listing'}
          </button>
        )}
      </div>
    </div>
  );
}
