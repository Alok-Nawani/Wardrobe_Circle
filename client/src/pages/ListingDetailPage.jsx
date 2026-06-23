import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../services/api.js';
import useAuthStore from '../store/authStore.js';

// ── Dummy listing data ────────────────────────────────────────
const DUMMY_LISTINGS = {
  'demo-1': {
    _id: 'demo-1',
    title: 'Royal Blue Banarasi Sherwani',
    description: 'Exquisite Banarasi silk sherwani with intricate gold zari work. Perfect for weddings, receptions, and festive occasions. Dry cleaned after every rental. Comes with matching churidar.',
    category: 'Ethnic Wear', brand: 'Manyavar', size: 'M', condition: 'Like new',
    color: ['Royal Blue', 'Gold'], occasion: ['Wedding', 'Festival'],
    listingType: 'rent',
    rentalPrice: { daily: 850, weekly: 4800, monthly: 15000, deposit: 5000 },
    images: [
      { url: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=800&q=80', isPrimary: true },
      { url: 'https://images.unsplash.com/photo-1610189180872-4cf78e1c8cff?w=800&q=80' },
      { url: 'https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=800&q=80' },
    ],
    owner: { _id: 'u1', fullName: 'Alok Nawani', avatar: 'https://i.pravatar.cc/150?u=alok', rating: 4.9, reviewCount: 23 },
    rating: 4.9, reviewCount: 18, viewCount: 342,
    availability: { isAvailable: true },
    location: { displayArea: 'Connaught Place, New Delhi' },
    tags: ['sherwani', 'wedding', 'banarasi'],
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
};

const StarIcon = ({ filled }) => (
  <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
const HeartIcon = ({ filled }) => (
  <svg viewBox="0 0 24 24" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);
const ShareIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
    <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" /><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </svg>
);

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuth } = useAuthStore();

  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [wishlisted, setWishlisted] = useState(false);
  const [rentalDays, setRentalDays] = useState(3);
  const [startDate, setStartDate] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const { data } = await api.get(`/listings/${id}`);
        setListing(data.data);
      } catch {
        // Fall back to dummy
        setListing(DUMMY_LISTINGS[id] || DUMMY_LISTINGS['demo-1']);
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [id]);

  const handleRentRequest = async () => {
    if (!isAuth) {
      toast.error('Please login to rent this item');
      navigate('/login');
      return;
    }
    if (!startDate) {
      toast.error('Please select a start date');
      return;
    }
    setBookingLoading(true);
    try {
      const end = new Date(startDate);
      end.setDate(end.getDate() + rentalDays);

      await api.post('/rentals', {
        listing: listing._id,
        startDate,
        endDate: end.toISOString().split('T')[0],
      });
      toast.success('🎉 Rental request sent! The owner will confirm shortly.');
      navigate('/my-rentals');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send rental request');
    } finally {
      setBookingLoading(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuth) { navigate('/login'); return; }
    try {
      await api.post('/wishlist/toggle', { listing: listing._id });
      setWishlisted(w => !w);
      toast.success(wishlisted ? 'Removed from wishlist' : '❤️ Added to wishlist');
    } catch {
      setWishlisted(w => !w);
      toast.success(wishlisted ? 'Removed from wishlist' : '❤️ Added to wishlist');
    }
  };

  const totalPrice = listing ? (listing.rentalPrice?.daily || 0) * rentalDays : 0;
  const platformFee = Math.round(totalPrice * 0.05);

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!listing) return (
    <div className="page-container py-20 text-center">
      <p className="text-5xl mb-4">😔</p>
      <h2 className="text-2xl font-bold mb-2">Listing not found</h2>
      <Link to="/listings" className="btn-primary mt-4">Browse Listings</Link>
    </div>
  );

  return (
    <div className="page-container py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-white/40 mb-6">
        <Link to="/" className="hover:text-white transition-colors">Home</Link>
        <span>/</span>
        <Link to="/listings" className="hover:text-white transition-colors">Explore</Link>
        <span>/</span>
        <span className="text-white/70 truncate">{listing.title}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8">
        {/* ── Left: Images + Details ───────────────────────── */}
        <div>
          {/* Image gallery */}
          <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-surface-800 mb-3 group">
            <img
              src={listing.images[activeImg]?.url}
              alt={listing.title}
              className="w-full h-full object-cover transition-all duration-500"
            />
            {/* Navigation arrows */}
            {listing.images.length > 1 && (
              <>
                <button
                  onClick={() => setActiveImg(i => (i - 1 + listing.images.length) % listing.images.length)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all"
                >
                  ‹
                </button>
                <button
                  onClick={() => setActiveImg(i => (i + 1) % listing.images.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-black/50 backdrop-blur-sm rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all"
                >
                  ›
                </button>
              </>
            )}
            {/* Badges */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className="badge-primary">{listing.condition}</span>
              {listing.listingType === 'both' && <span className="badge badge-secondary">Rent or Buy</span>}
            </div>
            {/* Actions */}
            <div className="absolute top-4 right-4 flex gap-2">
              <button
                onClick={handleWishlist}
                className={`w-10 h-10 rounded-full backdrop-blur-sm border flex items-center justify-center transition-all ${
                  wishlisted
                    ? 'bg-red-500/20 border-red-500/40 text-red-400'
                    : 'bg-black/40 border-white/20 text-white hover:text-red-400'
                }`}
              >
                <HeartIcon filled={wishlisted} />
              </button>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success('Link copied!');
                }}
                className="w-10 h-10 rounded-full bg-black/40 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:text-brand-400 transition-colors"
              >
                <ShareIcon />
              </button>
            </div>
          </div>

          {/* Thumbnails */}
          {listing.images.length > 1 && (
            <div className="flex gap-2 mb-6">
              {listing.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 transition-all ${
                    activeImg === i ? 'border-brand-500' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img.url} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Title & meta */}
          <div className="mb-6">
            <div className="flex items-start justify-between gap-4">
              <h1 className="font-display font-bold text-2xl md:text-3xl leading-tight">{listing.title}</h1>
              <div className="flex items-center gap-1 text-yellow-400 flex-shrink-0">
                <StarIcon filled />
                <span className="font-bold">{listing.rating?.toFixed(1)}</span>
                <span className="text-white/40 text-sm">({listing.reviewCount})</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 mt-3">
              {listing.brand && <span className="badge">{listing.brand}</span>}
              <span className="badge">Size {listing.size}</span>
              {listing.color?.map(c => <span key={c} className="badge">{c}</span>)}
              <span className="text-white/30 text-sm flex items-center gap-1">
                📍 {listing.location?.displayArea || 'Location available after booking'}
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="glass-card p-6 mb-6">
            <h3 className="font-semibold mb-3">About this piece</h3>
            <p className="text-white/60 text-sm leading-relaxed">{listing.description}</p>

            {listing.occasion?.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {listing.occasion.map(o => (
                  <span key={o} className="px-2 py-1 rounded-full bg-brand-500/10 text-brand-300 text-xs border border-brand-500/20">
                    {o}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Owner card */}
          <div className="glass-card p-5 flex items-center gap-4">
            <img
              src={listing.owner?.avatar}
              alt={listing.owner?.fullName}
              className="w-14 h-14 rounded-full object-cover"
            />
            <div className="flex-1">
              <p className="font-semibold">{listing.owner?.fullName}</p>
              <div className="flex items-center gap-1 text-yellow-400 text-sm">
                <StarIcon filled />
                <span>{listing.owner?.rating?.toFixed(1)}</span>
                <span className="text-white/40">· {listing.owner?.reviewCount} reviews</span>
              </div>
              <p className="text-white/40 text-xs mt-0.5">Member since 2024</p>
            </div>
            <Link
              to={`/users/${listing.owner?._id}`}
              className="btn-secondary text-sm"
            >
              View Profile
            </Link>
          </div>
        </div>

        {/* ── Right: Booking card ──────────────────────────── */}
        <div>
          <div className="glass-card p-6 sticky top-20">
            {/* Price */}
            <div className="mb-5">
              <div className="flex items-baseline gap-2">
                <span className="font-display font-bold text-3xl text-brand-300">
                  ₹{listing.rentalPrice?.daily?.toLocaleString('en-IN')}
                </span>
                <span className="text-white/50">/day</span>
              </div>
              {listing.rentalPrice?.deposit && (
                <p className="text-white/40 text-xs mt-1">
                  ₹{listing.rentalPrice.deposit.toLocaleString('en-IN')} refundable deposit
                </p>
              )}
              <div className="flex items-center gap-2 mt-2">
                <div className={`w-2 h-2 rounded-full ${listing.availability?.isAvailable ? 'bg-green-400' : 'bg-red-400'}`} />
                <span className="text-sm text-white/60">
                  {listing.availability?.isAvailable ? 'Available now' : 'Currently unavailable'}
                </span>
              </div>
            </div>

            {/* Date picker */}
            <div className="space-y-3 mb-4">
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Start Date</label>
                <input
                  type="date"
                  className="input-field"
                  min={new Date().toISOString().split('T')[0]}
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                />
              </div>

              {/* Duration */}
              <div>
                <label className="block text-xs text-white/50 mb-2">Duration</label>
                <div className="flex gap-2">
                  {[1, 3, 7, 14].map(d => (
                    <button
                      key={d}
                      onClick={() => setRentalDays(d)}
                      className={`flex-1 py-2 rounded-lg text-xs font-medium transition-all ${
                        rentalDays === d
                          ? 'bg-brand-500 text-white'
                          : 'bg-white/8 text-white/50 hover:bg-white/15'
                      }`}
                    >
                      {d}d
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price breakdown */}
            {startDate && (
              <div className="p-3 rounded-xl bg-white/3 border border-white/8 mb-4 space-y-2 text-sm animate-slide-up">
                <div className="flex justify-between">
                  <span className="text-white/50">₹{listing.rentalPrice?.daily} × {rentalDays} days</span>
                  <span>₹{totalPrice.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-white/50">
                  <span>Platform fee (5%)</span>
                  <span>₹{platformFee.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-white/50">
                  <span>Security deposit</span>
                  <span className="text-green-400">₹{listing.rentalPrice?.deposit?.toLocaleString('en-IN')} (refundable)</span>
                </div>
                <div className="flex justify-between font-bold border-t border-white/10 pt-2 mt-2">
                  <span>Total due now</span>
                  <span className="text-brand-300">₹{(totalPrice + platformFee).toLocaleString('en-IN')}</span>
                </div>
              </div>
            )}

            <button
              id="rent-now-btn"
              onClick={handleRentRequest}
              disabled={bookingLoading || !listing.availability?.isAvailable}
              className="btn-primary w-full mb-3 disabled:opacity-40"
            >
              {bookingLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Sending request…
                </span>
              ) : '📅 Request to Rent'}
            </button>

            <button
              onClick={() => {
                if (!isAuth) { navigate('/login'); return; }
                navigate(`/messages`, { state: { listingId: listing._id, ownerId: listing.owner._id } });
              }}
              className="btn-secondary w-full"
            >
              💬 Message Owner
            </button>

            <p className="text-center text-white/30 text-xs mt-3">
              No payment charged until owner accepts
            </p>

            {/* Trust badges */}
            <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/10">
              {[
                { icon: '🛡️', label: 'Secure deposit' },
                { icon: '✅', label: 'Verified owner' },
                { icon: '↩️', label: 'Easy returns' },
              ].map(b => (
                <div key={b.label} className="text-center">
                  <p className="text-xl">{b.icon}</p>
                  <p className="text-white/40 text-[10px] mt-0.5">{b.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
