import { useEffect, useState, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../services/api.js';
import ListingCard from '../components/listings/ListingCard.jsx';

const CATEGORIES = ['All', 'Casual', 'Formal', 'Ethnic', 'Wedding', 'Designer', 'Streetwear', 'Outerwear', 'Sportswear', 'Vintage', 'Party'];
const SORT_OPTIONS = [
  { value: 'distance', label: 'Nearest' },
  { value: 'newest', label: 'Newest' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'rating', label: 'Top Rated' },
];

const MATCHED_ITEMS = [
  { name: 'Ivory Organza Saree', category: 'Ethnic', material: 'Organza', image: 'https://images.unsplash.com/photo-1583316174775-bd6dc0e9f298?w=600&h=800&fit=crop' },
  { name: 'Midnight Blue Blazer', category: 'Formal', material: 'Wool Blend', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4e0a?w=600&h=800&fit=crop' },
  { name: 'Emerald Anarkali Set', category: 'Ethnic', material: 'Silk', image: 'https://images.unsplash.com/photo-1609748340878-31b87d1a2534?w=600&h=800&fit=crop' },
  { name: 'Pearl White Sherwani', category: 'Wedding', material: 'Brocade', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&h=800&fit=crop' },
  { name: 'Floral Wrap Dress', category: 'Casual', material: 'Chiffon', image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&h=800&fit=crop' },
  { name: 'Rust Crop Jacket', category: 'Streetwear', material: 'Denim', image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=800&fit=crop' },
  { name: 'Mustard Co-ord Set', category: 'Casual', material: 'Linen', image: 'https://images.unsplash.com/photo-1569839333583-7375336cde6d?w=600&h=800&fit=crop' },
  { name: 'Black Smoking Jacket', category: 'Designer', material: 'Velvet', image: 'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=600&h=800&fit=crop' },
  { name: 'Pastel Sharara Set', category: 'Ethnic', material: 'Georgette', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop' },
  { name: 'Caramel Trench Coat', category: 'Outerwear', material: 'Wool Blend', image: 'https://images.unsplash.com/photo-1548624313-0396a6a3b2ed?w=600&h=800&fit=crop' },
  { name: 'Gold Lehenga Choli', category: 'Wedding', material: 'Silk', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop' },
  { name: 'Beige Linen Suit', category: 'Formal', material: 'Linen', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop' },
  { name: 'Pleated Midi Skirt', category: 'Casual', material: 'Polyester Blend', image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&h=800&fit=crop' },
  { name: 'High-Rise Slim Jeans', category: 'Casual', material: 'Denim', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=800&fit=crop' },
  { name: 'Chunky Knit Cardigan', category: 'Outerwear', material: 'Wool Blend', image: 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?w=600&h=800&fit=crop' },
  { name: 'Printed Kurta Set', category: 'Ethnic', material: 'Cotton', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=800&fit=crop' },
  { name: 'Boho Maxi Dress', category: 'Casual', material: 'Rayon', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&h=800&fit=crop' },
  { name: 'Striped Linen Shirt', category: 'Casual', material: 'Linen', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=800&fit=crop' },
  { name: 'Blush Pink Gown', category: 'Party', material: 'Net', image: 'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=600&h=800&fit=crop' },
  { name: 'Charcoal Overcoat', category: 'Outerwear', material: 'Wool Blend', image: 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=600&h=800&fit=crop' },
  { name: 'White Lace Mini Dress', category: 'Party', material: 'Lace', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=800&fit=crop' },
  { name: 'Denim Jacket', category: 'Streetwear', material: 'Denim', image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&h=800&fit=crop' },
  { name: 'Olive Utility Jacket', category: 'Streetwear', material: 'Cotton', image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=800&fit=crop' },
  { name: 'Brown Leather Biker Jacket', category: 'Streetwear', material: 'Leather', image: 'https://images.unsplash.com/photo-1475180429745-7bf2f6f9a898?w=600&h=800&fit=crop' },
];

const OWNERS = [
  'Priya S.', 'Arjun M.', 'Meera K.', 'Rahul G.', 'Sneha R.', 'Karan P.', 'Ayesha T.', 'Vikram A.',
  'Pooja D.', 'Nisha L.', 'Ritu J.', 'Dev C.', 'Ananya B.', 'Siddharth V.', 'Kavya N.', 'Rohit S.',
  'Divya M.', 'Aditya K.', 'Shreya P.', 'Nikhil R.', 'Pallavi D.', 'Manish G.', 'Swati A.', 'Suresh T.',
  'Lakshmi V.', 'Rajesh B.', 'Sunita C.', 'Amit W.', 'Deepa F.', 'Vijay X.',
];
const CONDITIONS = ['Excellent', 'Good', 'Like New', 'Very Good'];
const AREAS = [
  'Bandra', 'Andheri', 'Dadar', 'Colaba', 'Juhu', 'Powai', 'Malad', 'Borivali',
  'Thane', 'Kurla', 'Wadala', 'Worli', 'Chembur', 'Kandivali', 'Goregaon',
];

function generateDummyListings(count) {
  return Array.from({ length: count }, (_, i) => {
    const item = MATCHED_ITEMS[i % MATCHED_ITEMS.length];
    const ownerIdx = i % OWNERS.length;
    const condIdx = i % CONDITIONS.length;
    const areaIdx = i % AREAS.length;
    const basePrice = 150 + (i % 20) * 50;
    return {
      _id: `dummy_${i + 1}`,
      title: item.name,
      category: item.category,
      rentalPrice: { daily: basePrice, weekly: basePrice * 3 },
      images: [{ url: item.image }],
      owner: { name: OWNERS[ownerIdx], avatar: '' },
      condition: CONDITIONS[condIdx],
      material: item.material,
      yearBought: 2020 + (i % 5),
      rating: parseFloat((3.8 + (i % 12) * 0.1).toFixed(1)),
      reviews: 2 + (i % 40),
      area: AREAS[areaIdx],
      _dummyDistance: parseFloat((0.2 + (i % 50) * 0.18).toFixed(1)),
    };
  });
}

const ALL_DUMMY = generateDummyListings(50);

export default function ListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationName, setLocationName] = useState('Detecting location…');
  const [locationError, setLocationError] = useState(false);
  const coordsRef = useRef({ lat: 19.076, lng: 72.8777 });

  const [filters, setFilters] = useState({
    category: searchParams.get('category') || 'All',
    sortBy: searchParams.get('sortBy') || 'distance',
    radius: Number(searchParams.get('radius')) || 10,
    search: '',
  });

  // --- Geolocation ---
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationName('Mumbai (default)');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        coordsRef.current = { lat, lng };
        try {
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
          );
          const data = await res.json();
          const city =
            data.address?.city ||
            data.address?.town ||
            data.address?.village ||
            data.address?.suburb ||
            'Your area';
          setLocationName(city);
        } catch {
          setLocationName('Your area');
        }
        fetchListings();
      },
      () => {
        setLocationError(true);
        setLocationName('Mumbai (default)');
        fetchListings();
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  }, []);

  const fetchListings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        lat: coordsRef.current.lat,
        lng: coordsRef.current.lng,
        radius: filters.radius,
        sortBy: filters.sortBy,
        ...(filters.category !== 'All' && { category: filters.category.toLowerCase() }),
      };
      const { data } = await api.get('/listings/nearby', { params });
      const serverListings = data.data || [];
      setListings(serverListings.length > 0 ? serverListings : ALL_DUMMY);
    } catch {
      setListings(ALL_DUMMY);
    } finally {
      setLoading(false);
    }
  }, [filters.radius, filters.sortBy, filters.category]);

  useEffect(() => { fetchListings(); }, [fetchListings]);

  const updateFilter = (key, value) => setFilters((f) => ({ ...f, [key]: value }));

  // Client-side filter + search
  let displayListings = filters.category === 'All'
    ? listings
    : listings.filter((l) => l.category?.toLowerCase() === filters.category.toLowerCase());

  if (filters.search.trim()) {
    const q = filters.search.toLowerCase();
    displayListings = displayListings.filter(
      (l) => l.title?.toLowerCase().includes(q) || l.category?.toLowerCase().includes(q) || l.material?.toLowerCase().includes(q)
    );
  }

  // Client-side sort
  if (filters.sortBy === 'price_asc') displayListings = [...displayListings].sort((a, b) => (a.rentalPrice?.daily || 0) - (b.rentalPrice?.daily || 0));
  if (filters.sortBy === 'price_desc') displayListings = [...displayListings].sort((a, b) => (b.rentalPrice?.daily || 0) - (a.rentalPrice?.daily || 0));
  if (filters.sortBy === 'rating') displayListings = [...displayListings].sort((a, b) => (b.rating || 0) - (a.rating || 0));
  if (filters.sortBy === 'distance') displayListings = [...displayListings].sort((a, b) => (a._dummyDistance || 0) - (b._dummyDistance || 0));

  return (
    <div className="page-container py-12">
      {/* Header */}
      <div className="mb-10">
        <div className="text-[#C2A578] text-[10px] tracking-[0.2em] uppercase font-bold mb-4">
          Within {filters.radius}km
        </div>
        <h1 className="font-serif text-5xl md:text-6xl text-white mb-3">
          Your <span className="italic text-white/80">circle</span> today
        </h1>
        <div className="flex items-center gap-4">
          <div className="flex items-center text-white/50 text-sm gap-2">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
              <circle cx="12" cy="10" r="3" />
            </svg>
            <span className="text-white/70 font-medium">{locationName}</span>
            <span className="text-white/30">•</span>
            <span>{displayListings.length} pieces nearby</span>
          </div>
          {locationError && (
            <span className="text-amber-400/60 text-[11px] border border-amber-400/20 rounded-full px-2.5 py-0.5">
              Enable location for hyper-local results
            </span>
          )}
        </div>
      </div>

      {/* Search bar */}
      <div className="relative mb-8">
        <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
        <input
          placeholder="Search by name, category, material…"
          value={filters.search}
          onChange={(e) => updateFilter('search', e.target.value)}
          className="w-full bg-white/[0.04] border border-white/8 rounded-full pl-10 pr-5 py-3 text-white placeholder-white/25 text-sm focus:outline-none focus:border-white/25 transition-colors"
        />
        {filters.search && (
          <button onClick={() => updateFilter('search', '')} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
            ✕
          </button>
        )}
      </div>

      {/* Categories & Filters Row */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
        <div className="flex gap-3 overflow-x-auto pb-2 w-full md:w-auto scrollbar-hide">
          {CATEGORIES.map((c) => (
            <button
              key={c}
              onClick={() => updateFilter('category', c)}
              className={`whitespace-nowrap px-5 py-2 rounded-full text-sm font-medium transition-colors border
                ${filters.category === c
                  ? 'bg-white text-black border-white'
                  : 'bg-transparent text-white/60 border-white/10 hover:border-white/30 hover:text-white'}`}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-8 w-full md:w-auto">
          <div className="flex items-center gap-3">
            <svg className="text-white/40" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="4" y1="6" x2="20" y2="6"/><line x1="4" y1="12" x2="14" y2="12"/><line x1="4" y1="18" x2="8" y2="18"/></svg>
            <select
              value={filters.sortBy}
              onChange={(e) => updateFilter('sortBy', e.target.value)}
              className="bg-transparent text-white text-sm focus:outline-none cursor-pointer"
            >
              {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value} className="bg-[#111]">{o.label}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-3">
            <svg className="text-white/40" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>
            <span className="text-white/40 text-sm">Radius</span>
            <input
              type="range" min="1" max="50"
              value={filters.radius}
              onChange={(e) => updateFilter('radius', Number(e.target.value))}
              className="w-24 accent-[#C2A578] cursor-pointer"
            />
            <span className="text-white text-sm w-10 text-right">{filters.radius}km</span>
          </div>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {[1,2,3,4,5,6,7,8].map((i) => <div key={i} className="skeleton aspect-[3/4] rounded-2xl" />)}
        </div>
      ) : displayListings.length === 0 ? (
        <div className="py-24 text-center border border-white/10 rounded-3xl mt-8">
          <p className="text-4xl mb-4">🔍</p>
          <p className="text-white/50 mb-2">No pieces match your search.</p>
          <button onClick={() => setFilters(f => ({ ...f, search: '', category: 'All' }))} className="text-[#C2A578] text-sm underline underline-offset-4">Clear filters</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {displayListings.map((listing) => (
            <ListingCard
              key={listing._id}
              listing={listing}
              distance={listing._dummyDistance}
            />
          ))}
        </div>
      )}
    </div>
  );
}
