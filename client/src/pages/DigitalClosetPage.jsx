import { useState, useEffect } from 'react';
import api from '../services/api.js';
import { toast } from 'react-hot-toast';

// ── Rich dummy closet items ──────────────────────────────────────────────────
const DUMMY_OWNED = [
  {
    _id: 'c1',
    name: 'Midnight Blue Blazer',
    category: 'Formal',
    color: 'Navy Blue',
    material: 'Wool Blend',
    brand: 'Van Heusen',
    yearBought: 2022,
    timesWorn: 18,
    imageUrl: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4e0a?w=600&h=800&fit=crop',
  },
  {
    _id: 'c2',
    name: 'Printed Kurta Set',
    category: 'Ethnic',
    color: 'White/Blue',
    material: 'Cotton',
    brand: 'Fabindia',
    yearBought: 2023,
    timesWorn: 34,
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=800&fit=crop',
  },
  {
    _id: 'c3',
    name: 'High-Rise Slim Jeans',
    category: 'Casual',
    color: 'Dark Indigo',
    material: 'Denim',
    brand: "Levi's",
    yearBought: 2021,
    timesWorn: 67,
    imageUrl: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=800&fit=crop',
  },
  {
    _id: 'c4',
    name: 'Floral Wrap Dress',
    category: 'Casual',
    color: 'Multicolor',
    material: 'Chiffon',
    brand: 'H&M',
    yearBought: 2023,
    timesWorn: 8,
    imageUrl: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&h=800&fit=crop',
  },
  {
    _id: 'c5',
    name: 'Caramel Trench Coat',
    category: 'Outerwear',
    color: 'Caramel Brown',
    material: 'Wool Blend',
    brand: 'Zara',
    yearBought: 2022,
    timesWorn: 11,
    imageUrl: 'https://images.unsplash.com/photo-1548624313-0396a6a3b2ed?w=600&h=800&fit=crop',
  },
  {
    _id: 'c6',
    name: 'Black Smoking Jacket',
    category: 'Designer',
    color: 'Black',
    material: 'Velvet',
    brand: 'Mango',
    yearBought: 2024,
    timesWorn: 3,
    imageUrl: 'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=600&h=800&fit=crop',
  },
  {
    _id: 'c7',
    name: 'Mustard Co-ord Set',
    category: 'Casual',
    color: 'Mustard Yellow',
    material: 'Linen',
    brand: 'Westside',
    yearBought: 2023,
    timesWorn: 14,
    imageUrl: 'https://images.unsplash.com/photo-1569839333583-7375336cde6d?w=600&h=800&fit=crop',
  },
  {
    _id: 'c8',
    name: 'Pastel Sharara Set',
    category: 'Ethnic',
    color: 'Peach',
    material: 'Georgette',
    brand: 'Global Desi',
    yearBought: 2022,
    timesWorn: 22,
    imageUrl: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop',
  },
];

const DUMMY_LISTED = [
  {
    _id: 'l1',
    name: 'Gold Lehenga Choli',
    category: 'Wedding',
    color: 'Gold & Red',
    material: 'Zari Silk',
    rentalPrice: { daily: 999 },
    imageUrl: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop',
    bookings: 4,
    earned: 3996,
  },
  {
    _id: 'l2',
    name: 'Ivory Organza Saree',
    category: 'Ethnic',
    color: 'Ivory',
    material: 'Organza',
    rentalPrice: { daily: 350 },
    imageUrl: 'https://images.unsplash.com/photo-1583316174775-bd6dc0e9f298?w=600&h=800&fit=crop',
    bookings: 7,
    earned: 2450,
  },
  {
    _id: 'l3',
    name: 'Pearl White Sherwani',
    category: 'Wedding',
    color: 'White',
    material: 'Brocade',
    rentalPrice: { daily: 699 },
    imageUrl: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&h=800&fit=crop',
    bookings: 3,
    earned: 2097,
  },
];

const CATEGORY_COLORS = {
  Ethnic: '#C2A578',
  Formal: '#2196F3',
  Casual: '#4CAF50',
  Wedding: '#EC4899',
  Designer: '#7C3AED',
  Outerwear: '#F59E0B',
  Streetwear: '#FF5722',
};

export default function DigitalClosetPage() {
  const [activeTab, setActiveTab] = useState('owned');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const endpoint = activeTab === 'owned' ? '/closet' : '/listings?myListings=true';
      const { data } = await api.get(endpoint);
      const serverItems = data.data || [];
      setItems(serverItems.length > 0 ? serverItems : (activeTab === 'owned' ? DUMMY_OWNED : DUMMY_LISTED));
    } catch {
      setItems(activeTab === 'owned' ? DUMMY_OWNED : DUMMY_LISTED);
    } finally {
      setLoading(false);
    }
  };

  const totalEarned = DUMMY_LISTED.reduce((sum, i) => sum + i.earned, 0);
  const totalWorn = DUMMY_OWNED.reduce((sum, i) => sum + i.timesWorn, 0);

  return (
    <div className="page-container py-12 flex flex-col min-h-[calc(100vh-160px)]">
      
      {/* Header Row */}
      <div className="flex items-start justify-between mb-8 relative">
        <div>
          <div className="text-[#C2A578] text-[10px] tracking-[0.2em] uppercase font-bold mb-3">
            Digital Twin
          </div>
          <h1 className="font-serif text-5xl text-white">My closet</h1>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-white text-black px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-white/90 transition-colors flex items-center gap-2"
        >
          <span>+</span> Add piece
        </button>

        {/* Center Toggle */}
        <div className="absolute left-1/2 -translate-x-1/2 top-4 hidden md:flex p-1 bg-[#1A1A1A] rounded-full border border-white/5">
          <button
            className={`px-8 py-2.5 rounded-full text-sm font-medium transition-all ${
              activeTab === 'owned' ? 'bg-[#2A2A2A] text-white shadow-sm' : 'text-white/40 hover:text-white/80'
            }`}
            onClick={() => setActiveTab('owned')}
          >
            Owned
          </button>
          <button
            className={`px-8 py-2.5 rounded-full text-sm font-medium transition-all ${
              activeTab === 'rented' ? 'bg-[#2A2A2A] text-white shadow-sm' : 'text-white/40 hover:text-white/80'
            }`}
            onClick={() => setActiveTab('rented')}
          >
            Listed for rent
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mb-10">
        <div className="p-4 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
          <p className="font-serif text-3xl text-white">{DUMMY_OWNED.length}</p>
          <p className="text-white/40 text-xs mt-1 uppercase tracking-wider">Items owned</p>
        </div>
        <div className="p-4 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
          <p className="font-serif text-3xl text-[#C2A578]">₹{totalEarned.toLocaleString()}</p>
          <p className="text-white/40 text-xs mt-1 uppercase tracking-wider">Earned from renting</p>
        </div>
        <div className="p-4 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
          <p className="font-serif text-3xl text-white">{totalWorn}</p>
          <p className="text-white/40 text-xs mt-1 uppercase tracking-wider">Total wears</p>
        </div>
      </div>

      {/* Mobile Toggle */}
      <div className="flex md:hidden p-1 bg-[#1A1A1A] rounded-full border border-white/5 mb-8 self-center">
        <button
          className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
            activeTab === 'owned' ? 'bg-[#2A2A2A] text-white shadow-sm' : 'text-white/40 hover:text-white/80'
          }`}
          onClick={() => setActiveTab('owned')}
        >
          Owned
        </button>
        <button
          className={`px-6 py-2 rounded-full text-sm font-medium transition-all ${
            activeTab === 'rented' ? 'bg-[#2A2A2A] text-white shadow-sm' : 'text-white/40 hover:text-white/80'
          }`}
          onClick={() => setActiveTab('rented')}
        >
          Listed for rent
        </button>
      </div>

      {/* Grid or Empty State */}
      <div className="flex-1">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map(i => <div key={i} className="skeleton aspect-[3/4] rounded-2xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {items.map(item => {
              const catColor = CATEGORY_COLORS[item.category] || '#ffffff';
              return (
                <div
                  key={item._id}
                  onClick={() => setSelectedItem(item)}
                  className="relative w-full aspect-[3/4] rounded-2xl overflow-hidden group border border-white/5 cursor-pointer hover:border-white/20 transition-all duration-300 hover:-translate-y-1"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=800&fit=crop'; }}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Category badge */}
                  <div
                    className="absolute top-3 left-3 backdrop-blur-md px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase"
                    style={{ background: `${catColor}20`, color: catColor, border: `1px solid ${catColor}40` }}
                  >
                    {item.category}
                  </div>

                  {/* Rental income badge (listed items only) */}
                  {activeTab === 'rented' && item.earned && (
                    <div className="absolute top-3 right-3 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 backdrop-blur-md px-2 py-1 rounded-full text-[10px] font-bold">
                      ₹{item.earned}
                    </div>
                  )}

                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-4">
                    <h3 className="font-serif text-lg text-white leading-tight">{item.name}</h3>
                    <p className="text-white/50 text-xs mt-1">{item.material} · {item.color}</p>
                    {activeTab === 'owned' && item.timesWorn !== undefined && (
                      <p className="text-white/40 text-[11px] mt-1">Worn {item.timesWorn}× · {item.yearBought}</p>
                    )}
                    {activeTab === 'rented' && item.bookings && (
                      <p className="text-white/40 text-[11px] mt-1">{item.bookings} bookings · ₹{item.rentalPrice?.daily}/day</p>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Add new piece card */}
            <button
              onClick={() => setShowAddModal(true)}
              className="aspect-[3/4] rounded-2xl border-2 border-dashed border-white/10 flex flex-col items-center justify-center gap-3 hover:border-white/25 hover:bg-white/[0.02] transition-all duration-300 group"
            >
              <div className="w-12 h-12 rounded-full border-2 border-dashed border-white/20 flex items-center justify-center group-hover:border-white/40 transition-colors">
                <span className="text-white/30 text-2xl group-hover:text-white/60 transition-colors">+</span>
              </div>
              <span className="text-white/30 text-xs group-hover:text-white/50 transition-colors">Add piece</span>
            </button>
          </div>
        )}
      </div>

      {/* Simple "Add Piece" modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <div
            className="bg-[#141414] border border-white/10 rounded-3xl p-8 w-full max-w-md"
            onClick={e => e.stopPropagation()}
          >
            <h2 className="font-serif text-3xl text-white mb-2">Add a piece</h2>
            <p className="text-white/40 text-sm mb-8">Log your item for AI outfit suggestions.</p>

            <div className="space-y-4">
              <input
                placeholder="Name (e.g. Floral Kurta)"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/25 text-sm focus:outline-none focus:border-white/30 transition-colors"
              />
              <input
                placeholder="Brand"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/25 text-sm focus:outline-none focus:border-white/30 transition-colors"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  placeholder="Color"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/25 text-sm focus:outline-none focus:border-white/30 transition-colors"
                />
                <input
                  placeholder="Material"
                  className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-white/25 text-sm focus:outline-none focus:border-white/30 transition-colors"
                />
              </div>
              <select className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white/70 text-sm focus:outline-none focus:border-white/30">
                <option value="" className="bg-[#141414]">Select Category</option>
                {Object.keys(CATEGORY_COLORS).map(c => (
                  <option key={c} value={c} className="bg-[#141414]">{c}</option>
                ))}
              </select>
              <button
                onClick={() => {
                  toast.success('Added to your digital closet!');
                  setShowAddModal(false);
                }}
                className="w-full bg-white text-black py-3 rounded-xl font-semibold text-sm hover:bg-white/90 transition-colors"
              >
                Add to Closet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
