import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../services/api.js';

const DUMMY_WISHLIST = [
  {
    _id: 'w1',
    listing: {
      _id: 'demo-1', title: 'Royal Blue Banarasi Sherwani', brand: 'Manyavar',
      size: 'M', condition: 'Like new', category: 'Ethnic Wear',
      rentalPrice: { daily: 850 },
      images: [{ url: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=400&q=80' }],
      rating: 4.9, reviewCount: 18,
      location: { displayArea: 'Connaught Place, New Delhi' },
      availability: { isAvailable: true },
    },
  },
  {
    _id: 'w2',
    listing: {
      _id: 'demo-7', title: 'Gold Kanjeevaram Silk Saree', brand: 'Nalli',
      size: 'Free Size', condition: 'New with tags', category: 'Ethnic Wear',
      rentalPrice: { daily: 1200 },
      images: [{ url: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&q=80' }],
      rating: 5.0, reviewCount: 7,
      location: { displayArea: 'T. Nagar, Chennai' },
      availability: { isAvailable: true },
    },
  },
  {
    _id: 'w3',
    listing: {
      _id: 'demo-10', title: 'Navy Blue Bandhgala Suit', brand: 'Raymond',
      size: 'L', condition: 'Like new', category: 'Formal Wear',
      rentalPrice: { daily: 550 },
      images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=400&q=80' }],
      rating: 4.7, reviewCount: 12,
      location: { displayArea: 'Bandra, Mumbai' },
      availability: { isAvailable: false },
    },
  },
  {
    _id: 'w4',
    listing: {
      _id: 'demo-15', title: 'Emerald Green Velvet Lehenga', brand: 'Sabyasachi',
      size: 'S', condition: 'Good', category: 'Ethnic Wear',
      rentalPrice: { daily: 2500 },
      images: [{ url: 'https://images.unsplash.com/photo-1610189180872-4cf78e1c8cff?w=400&q=80' }],
      rating: 4.8, reviewCount: 9,
      location: { displayArea: 'Golf Course Road, Gurugram' },
      availability: { isAvailable: true },
    },
  },
];

const StarIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" className="w-3.5 h-3.5 text-yellow-400">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);
const HeartIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
);

export default function WishlistPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState(DUMMY_WISHLIST);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const fetchWishlist = async () => {
      setLoading(true);
      try {
        const { data } = await api.get('/wishlist');
        if (data.data?.length) setItems(data.data);
      } catch {
        // use dummy
      } finally {
        setLoading(false);
      }
    };
    fetchWishlist();
  }, []);

  const removeFromWishlist = async (itemId, listingId) => {
    try {
      await api.post('/wishlist/toggle', { listing: listingId });
    } catch { /* silent */ }
    setItems(prev => prev.filter(i => i._id !== itemId));
    toast.success('Removed from wishlist');
  };

  const filtered = filter === 'available'
    ? items.filter(i => i.listing.availability?.isAvailable)
    : items;

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display font-bold text-3xl">Wishlist</h1>
          <p className="text-white/50 mt-1">{items.length} saved items</p>
        </div>
        <div className="flex gap-2">
          {['all', 'available'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-all ${
                filter === f
                  ? 'bg-brand-500 text-white'
                  : 'bg-white/8 text-white/50 hover:bg-white/15'
              }`}
            >{f === 'all' ? `All (${items.length})` : `Available (${items.filter(i => i.listing.availability?.isAvailable).length})`}</button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <p className="text-5xl mb-4">💔</p>
          <h3 className="font-semibold text-xl mb-2">Your wishlist is empty</h3>
          <p className="text-white/40 text-sm mb-6">Save items you love while browsing the explore page</p>
          <Link to="/listings" className="btn-primary">Browse Listings</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filtered.map(({ _id, listing }) => (
            <div
              key={_id}
              className="glass-card overflow-hidden group hover:shadow-brand transition-all duration-300"
            >
              {/* Image */}
              <div className="relative aspect-[3/4] overflow-hidden">
                <img
                  src={listing.images[0]?.url}
                  alt={listing.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {/* Availability badge */}
                <div className="absolute top-3 left-3">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                    listing.availability?.isAvailable
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-red-500/20 text-red-400 border border-red-500/30'
                  }`}>
                    {listing.availability?.isAvailable ? 'Available' : 'Unavailable'}
                  </span>
                </div>
                {/* Remove button */}
                <button
                  onClick={() => removeFromWishlist(_id, listing._id)}
                  className="absolute top-3 right-3 w-8 h-8 bg-red-500/20 hover:bg-red-500/40 border border-red-500/30 rounded-full flex items-center justify-center text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  title="Remove from wishlist"
                >
                  <HeartIcon />
                </button>
              </div>

              {/* Details */}
              <div className="p-4">
                <h3 className="font-semibold text-sm leading-tight mb-1 line-clamp-2">{listing.title}</h3>

                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1">
                    <StarIcon />
                    <span className="text-white/60 text-xs">{listing.rating?.toFixed(1)} ({listing.reviewCount})</span>
                  </div>
                  <span className="text-white/40 text-xs">{listing.size}</span>
                </div>

                <p className="text-white/35 text-xs mb-3 truncate">📍 {listing.location?.displayArea}</p>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-bold text-brand-300">₹{listing.rentalPrice?.daily?.toLocaleString('en-IN')}</span>
                    <span className="text-white/40 text-xs">/day</span>
                  </div>
                  <button
                    onClick={() => navigate(`/listings/${listing._id}`)}
                    disabled={!listing.availability?.isAvailable}
                    className="px-3 py-1.5 bg-brand-500/20 hover:bg-brand-500/30 text-brand-300 text-xs rounded-lg transition-colors border border-brand-500/30 disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Rent Now
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Bottom CTA */}
      {items.length > 0 && (
        <div className="mt-10 glass-card p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div>
            <p className="font-semibold">Ready to rent?</p>
            <p className="text-white/40 text-sm">Browse more items or check out what's trending near you</p>
          </div>
          <Link to="/listings" className="btn-primary whitespace-nowrap">Explore More →</Link>
        </div>
      )}
    </div>
  );
}
