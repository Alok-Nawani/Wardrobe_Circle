import { useState, useMemo } from 'react';

// ─── Platforms ────────────────────────────────────────────────────────────────
const PLATFORMS = [
  { id: 'amazon',   name: 'Amazon Fashion', shortName: 'Amazon',   icon: '🛒', color: '#FF9900', bg: 'rgba(255,153,0,0.08)',   border: 'rgba(255,153,0,0.25)',   tag: 'Prime',    defaultConnected: true  },
  { id: 'myntra',   name: 'Myntra',         shortName: 'Myntra',   icon: '👗', color: '#FF3F6C', bg: 'rgba(255,63,108,0.08)',  border: 'rgba(255,63,108,0.25)',  tag: 'Trending', defaultConnected: true  },
  { id: 'flipkart', name: 'Flipkart',       shortName: 'Flipkart', icon: '🛍️', color: '#2874F0', bg: 'rgba(40,116,240,0.08)', border: 'rgba(40,116,240,0.25)', tag: 'Sale',     defaultConnected: false },
  { id: 'meesho',   name: 'Meesho',         shortName: 'Meesho',   icon: '🧵', color: '#A020F0', bg: 'rgba(160,32,240,0.08)', border: 'rgba(160,32,240,0.25)', tag: 'Budget',   defaultConnected: false },
  { id: 'ajio',     name: 'Ajio',           shortName: 'Ajio',     icon: '✨', color: '#E63946', bg: 'rgba(230,57,70,0.08)',  border: 'rgba(230,57,70,0.25)',  tag: 'Premium',  defaultConnected: false },
];

const PLATFORM_MAP = Object.fromEntries(PLATFORMS.map(p => [p.id, p]));

// ─── Wardrobe Gaps ────────────────────────────────────────────────────────────
const WARDROBE_GAPS = [
  { label: 'Formal Jacket',    missing: true,  icon: '🧥' },
  { label: 'White Shirt',      missing: true,  icon: '👔' },
  { label: 'Denim Jeans',      missing: false, icon: '👖' },
  { label: 'Summer Dress',     missing: true,  icon: '👗' },
  { label: 'Sneakers',         missing: false, icon: '👟' },
  { label: 'Evening Clutch',   missing: true,  icon: '👜' },
  { label: 'Kurti Set',        missing: false, icon: '👘' },
  { label: 'Lounge Wear',      missing: true,  icon: '🩱' },
  { label: 'Party Heels',      missing: true,  icon: '👠' },
  { label: 'Winter Coat',      missing: false, icon: '🧣' },
  { label: 'Ethnic Dupatta',   missing: true,  icon: '🪡' },
  { label: 'Formal Trousers',  missing: false, icon: '🩲' },
];

// ─── AI Tags ────────────────────────────────────────────────────────────────
const AI_TAGS = [
  { tag: 'Wardrobe Gap',      color: '#C2A578' },
  { tag: 'Perfect Match',     color: '#4CAF50' },
  { tag: 'AI Pick',           color: '#7C3AED' },
  { tag: 'Top Rated',         color: '#2196F3' },
  { tag: 'Capsule Essential', color: '#F59E0B' },
  { tag: 'Rent-to-Own',       color: '#EC4899' },
  { tag: 'Trending Locally',  color: '#10B981' },
  { tag: 'Budget Pick',       color: '#A020F0' },
  { tag: 'Season Favourite',  color: '#FF5722' },
  { tag: 'Style Upgrade',     color: '#00BCD4' },
];

const AI_REASONS = [
  'Missing from your closet for formal occasions',
  'Pairs perfectly with your black heels in closet',
  'AI Stylist recommended for 3+ outfit combos',
  'Your denim is 3 years old — time to refresh',
  'Completes your fall capsule wardrobe',
  'Rented similar styles 4 times — worth owning',
  'Popular at festivals in your area this month',
  'Matches your existing colour palette',
  'Fills the "smart casual Friday" gap',
  'Goes with 7 items already in your closet',
  'Weather forecast needs this for next 2 weeks',
  'Top rented style nearby — own yours instead',
  'Completes a 5-outfit combo from closet items',
  'Only 2 left in your size — grab now',
  'Your style twin bought this last week',
];

// ─── Matched Fashion Items ───────────────────────────────────────────────────────
const MATCHED_ITEMS = [
  { name: 'Ivory Organza Saree', category: 'Ethnic', image: 'https://images.unsplash.com/photo-1583316174775-bd6dc0e9f298?w=600&h=800&fit=crop' },
  { name: 'Midnight Blue Blazer', category: 'Formal', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4e0a?w=600&h=800&fit=crop' },
  { name: 'Emerald Anarkali Set', category: 'Ethnic', image: 'https://images.unsplash.com/photo-1609748340878-31b87d1a2534?w=600&h=800&fit=crop' },
  { name: 'Pearl White Sherwani', category: 'Wedding', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&h=800&fit=crop' },
  { name: 'Floral Wrap Dress', category: 'Casual', image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&h=800&fit=crop' },
  { name: 'Rust Crop Jacket', category: 'Streetwear', image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=800&fit=crop' },
  { name: 'Mustard Co-ord Set', category: 'Casual', image: 'https://images.unsplash.com/photo-1569839333583-7375336cde6d?w=600&h=800&fit=crop' },
  { name: 'Black Smoking Jacket', category: 'Designer', image: 'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=600&h=800&fit=crop' },
  { name: 'Pastel Sharara Set', category: 'Ethnic', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop' },
  { name: 'Caramel Trench Coat', category: 'Outerwear', image: 'https://images.unsplash.com/photo-1548624313-0396a6a3b2ed?w=600&h=800&fit=crop' },
  { name: 'Gold Lehenga Choli', category: 'Wedding', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop' },
  { name: 'Beige Linen Suit', category: 'Formal', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop' },
  { name: 'Pleated Midi Skirt', category: 'Casual', image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&h=800&fit=crop' },
  { name: 'High-Rise Slim Jeans', category: 'Casual', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=800&fit=crop' },
  { name: 'Chunky Knit Cardigan', category: 'Outerwear', image: 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?w=600&h=800&fit=crop' },
  { name: 'Printed Kurta Set', category: 'Ethnic', image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=800&fit=crop' },
  { name: 'Boho Maxi Dress', category: 'Casual', image: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=600&h=800&fit=crop' },
  { name: 'Striped Linen Shirt', category: 'Casual', image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=800&fit=crop' },
  { name: 'Blush Pink Gown', category: 'Party', image: 'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?w=600&h=800&fit=crop' },
  { name: 'Charcoal Overcoat', category: 'Outerwear', image: 'https://images.unsplash.com/photo-1485462537746-965f33f7f6a7?w=600&h=800&fit=crop' },
  { name: 'White Lace Mini Dress', category: 'Party', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=600&h=800&fit=crop' },
  { name: 'Denim Jacket', category: 'Streetwear', image: 'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=600&h=800&fit=crop' },
  { name: 'Olive Utility Jacket', category: 'Streetwear', image: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=600&h=800&fit=crop' },
  { name: 'Brown Leather Biker Jacket', category: 'Streetwear', image: 'https://images.unsplash.com/photo-1475180429745-7bf2f6f9a898?w=600&h=800&fit=crop' },
];

const BRANDS = [
  'Arrow', 'H&M', 'Van Heusen', "Levi's", 'ONLY', 'Zara', 'Biba', 'Rangmanch',
  'W', 'FabIndia', 'Global Desi', 'AND', 'Sangria', 'MANGO', 'Vero Moda',
  'Allen Solly', 'Aurelia', 'Anita Dongre', 'Ritu Kumar', 'Raymond',
  'Peter England', 'Louis Philippe', 'Chemistry', 'Anouk', 'Juniper',
  'Usher in', 'Ethnic Junction', 'Soch', 'Indya', 'House of Pataudi',
];

const PLATFORM_IDS = ['amazon', 'myntra', 'flipkart', 'meesho', 'ajio'];

function generateProducts(count) {
  return Array.from({ length: count }, (_, i) => {
    const base = 399 + (i % 35) * 180;
    const orig = base + base * (0.2 + (i % 6) * 0.1);
    const disc = Math.round((1 - base / orig) * 100);
    const tagIdx = i % AI_TAGS.length;
    const item = MATCHED_ITEMS[i % MATCHED_ITEMS.length];
    return {
      id: i + 1,
      platform: PLATFORM_IDS[i % PLATFORM_IDS.length],
      name: item.name,
      brand: BRANDS[i % BRANDS.length],
      category: item.category,
      price: base,
      originalPrice: Math.round(orig),
      discount: disc,
      image: item.image,
      reason: AI_REASONS[i % AI_REASONS.length],
      rating: parseFloat((3.9 + (i % 11) * 0.09).toFixed(1)),
      reviews: 50 + (i % 8) * 500 + (i * 17) % 3000,
      tag: AI_TAGS[tagIdx].tag,
      tagColor: AI_TAGS[tagIdx].color,
      link: '#',
    };
  });
}

const ALL_PRODUCTS = generateProducts(120);

const PAGE_SIZE = 16;

export default function ShopPage() {
  const [connected, setConnected] = useState(
    Object.fromEntries(PLATFORMS.map(p => [p.id, p.defaultConnected]))
  );
  const [connecting, setConnecting] = useState(null);
  const [activePlatform, setActivePlatform] = useState('all');
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState('default');

  const toggleConnect = async (id) => {
    setConnecting(id);
    await new Promise(r => setTimeout(r, 1000));
    setConnected(prev => ({ ...prev, [id]: !prev[id] }));
    setConnecting(null);
  };

  const connectedPlatforms = PLATFORMS.filter(p => connected[p.id]);

  const filtered = useMemo(() => {
    let list = ALL_PRODUCTS.filter(p => connected[p.platform]);
    if (activePlatform !== 'all') list = list.filter(p => p.platform === activePlatform);
    if (activeCategory !== 'All') list = list.filter(p => p.category === activeCategory);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    if (sortBy === 'price_asc') list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'rating') list = [...list].sort((a, b) => b.rating - a.rating);
    if (sortBy === 'discount') list = [...list].sort((a, b) => b.discount - a.discount);
    return list;
  }, [connected, activePlatform, activeCategory, search, sortBy]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paged = filtered.slice(0, page * PAGE_SIZE);

  const connectedCount = Object.values(connected).filter(Boolean).length;

  return (
    <div className="page-container py-12">

      {/* Header */}
      <div className="mb-10">
        <div className="text-[#C2A578] text-[10px] tracking-[0.2em] uppercase font-bold mb-3">
          AI-Curated • {filtered.length} recommendations
        </div>
        <h1 className="font-serif text-5xl md:text-6xl text-white mb-3">
          Shop <span className="italic text-white/70">smarter</span>
        </h1>
        <p className="text-white/40 text-sm">
          {connectedCount} platform{connectedCount !== 1 ? 's' : ''} connected — AI fills your wardrobe gaps.
        </p>
      </div>

      {/* Platform Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-12">
        {PLATFORMS.map(platform => {
          const isConn = connected[platform.id];
          const isConnecting = connecting === platform.id;
          return (
            <div
              key={platform.id}
              className="relative rounded-2xl p-4 flex flex-col gap-3 transition-all duration-300"
              style={{
                background: platform.bg,
                border: `1px solid ${isConn ? platform.border : 'rgba(255,255,255,0.06)'}`,
              }}
            >
              {isConn && (
                <div className="absolute top-3 right-3 w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
              )}
              <div className="flex items-center gap-2">
                <span className="text-xl">{platform.icon}</span>
                <div>
                  <p className="text-white text-xs font-semibold leading-tight">{platform.name}</p>
                  <span className="text-[10px] font-bold tracking-wider uppercase" style={{ color: platform.color }}>{platform.tag}</span>
                </div>
              </div>
              <button
                onClick={() => toggleConnect(platform.id)}
                disabled={isConnecting}
                className="w-full py-1.5 rounded-xl text-[11px] font-semibold transition-all"
                style={isConn ? {
                  background: 'rgba(255,255,255,0.04)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.08)',
                } : {
                  background: platform.bg, color: platform.color, border: `1px solid ${platform.border}`,
                }}
              >
                {isConnecting
                  ? <span className="flex items-center justify-center gap-1"><span className="w-2.5 h-2.5 border border-current border-t-transparent rounded-full animate-spin" />Connecting</span>
                  : isConn ? 'Connected ✓' : 'Connect →'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Wardrobe Gap Analysis */}
      <div className="mb-10 p-6 rounded-2xl border border-white/8 bg-white/[0.02]">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-white font-serif text-2xl">Wardrobe Gap Analysis</h2>
          <span className="text-[#C2A578] text-[10px] font-bold tracking-wider uppercase">AI Detected</span>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {WARDROBE_GAPS.map(item => (
            <div
              key={item.label}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs transition-all ${
                item.missing
                  ? 'border-[#C2A578]/40 bg-[#C2A578]/8 text-[#C2A578]'
                  : 'border-white/8 bg-white/[0.02] text-white/25 line-through'
              }`}
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
              {item.missing && <span className="text-[9px] font-bold text-[#C2A578]/60 ml-0.5">MISSING</span>}
            </div>
          ))}
        </div>
      </div>

      {/* Filters row */}
      <div className="flex flex-col gap-4 mb-8">
        {/* Search */}
        <div className="relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
          </svg>
          <input
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
            placeholder="Search product, brand, category…"
            className="w-full bg-white/[0.03] border border-white/8 rounded-full pl-10 pr-10 py-2.5 text-white placeholder-white/20 text-sm focus:outline-none focus:border-white/25 transition-colors"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white text-lg leading-none">×</button>
          )}
        </div>

        {/* Platform tabs */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
          <button
            onClick={() => { setActivePlatform('all'); setPage(1); }}
            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium border transition-all ${activePlatform === 'all' ? 'bg-white text-black border-white' : 'text-white/50 border-white/10 hover:text-white hover:border-white/25'}`}
          >
            All Platforms
          </button>
          {connectedPlatforms.map(p => (
            <button
              key={p.id}
              onClick={() => { setActivePlatform(p.id); setPage(1); }}
              className="whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium border transition-all"
              style={activePlatform === p.id
                ? { background: p.color, color: '#fff', borderColor: p.color }
                : { background: 'transparent', color: 'rgba(255,255,255,0.45)', borderColor: 'rgba(255,255,255,0.1)' }
              }
            >
              {p.icon} {p.shortName}
            </button>
          ))}
        </div>

        {/* Category + Sort */}
        <div className="flex items-center justify-between gap-4">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
            {['All', 'Ethnic', 'Casual', 'Formal', 'Party', 'Designer', 'Sportswear', 'Wedding', 'Outerwear', 'Streetwear'].map(cat => (
              <button
                key={cat}
                onClick={() => { setActiveCategory(cat); setPage(1); }}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium border transition-all ${
                  activeCategory === cat
                    ? 'bg-white/10 text-white border-white/25'
                    : 'text-white/40 border-white/8 hover:text-white/70'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <select
            value={sortBy}
            onChange={e => { setSortBy(e.target.value); setPage(1); }}
            className="bg-white/5 border border-white/10 rounded-full px-4 py-1.5 text-white/70 text-xs focus:outline-none shrink-0"
          >
            <option value="default" className="bg-[#111]">Sort: Default</option>
            <option value="price_asc" className="bg-[#111]">Price: Low → High</option>
            <option value="price_desc" className="bg-[#111]">Price: High → Low</option>
            <option value="rating" className="bg-[#111]">Top Rated</option>
            <option value="discount" className="bg-[#111]">Biggest Discount</option>
          </select>
        </div>
      </div>

      {/* Header for results */}
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-serif text-2xl text-white">
          Recommended for <span className="italic text-white/60">your wardrobe</span>
        </h2>
        <span className="text-white/30 text-sm">{filtered.length} results</span>
      </div>

      {/* Products Grid */}
      {filtered.length === 0 ? (
        <div className="py-24 text-center border border-white/8 rounded-3xl">
          <p className="text-3xl mb-4">🔌</p>
          <p className="text-white/50 mb-2">
            {connectedCount === 0
              ? 'Connect a platform above to see recommendations.'
              : 'No products match your current filters.'}
          </p>
          {search && (
            <button onClick={() => setSearch('')} className="text-[#C2A578] text-sm underline underline-offset-4 mt-2">Clear search</button>
          )}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-5">
            {paged.map(product => {
              const pInfo = PLATFORM_MAP[product.platform];
              return (
                <a
                  key={product.id}
                  href={product.link}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group relative flex flex-col rounded-2xl overflow-hidden border border-white/8 bg-white/[0.015] hover:border-white/20 transition-all duration-300 hover:-translate-y-1"
                >
                  {/* Image */}
                  <div className="relative aspect-[3/4] overflow-hidden">
                    <img
                      src={product.image}
                      alt={product.name}
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=800&fit=crop'; }}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                    {/* Discount badge */}
                    <div className="absolute top-2.5 left-2.5 bg-black/60 backdrop-blur-md text-white px-2 py-0.5 rounded-full text-[10px] font-bold">
                      -{product.discount}%
                    </div>
                    {/* Platform badge */}
                    <div
                      className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full text-[10px] font-bold backdrop-blur-md"
                      style={{ background: pInfo?.bg, color: pInfo?.color, border: `1px solid ${pInfo?.border}` }}
                    >
                      {pInfo?.icon}
                    </div>
                    {/* Gradient */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0A]/90 via-transparent to-transparent opacity-60" />
                  </div>

                  {/* Info */}
                  <div className="p-3.5 flex-1 flex flex-col gap-1.5">
                    {/* AI Tag */}
                    <div
                      className="text-[9px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full self-start"
                      style={{ color: product.tagColor, background: `${product.tagColor}18`, border: `1px solid ${product.tagColor}28` }}
                    >
                      {product.tag}
                    </div>
                    <p className="text-white/35 text-[10px]">{product.brand}</p>
                    <h3 className="font-serif text-white text-sm leading-tight line-clamp-2">{product.name}</h3>
                    <p className="text-white/30 text-[10px] leading-relaxed flex-1 line-clamp-2 italic">
                      "{product.reason}"
                    </p>
                    {/* Price row */}
                    <div className="flex items-center justify-between pt-1.5 border-t border-white/8 mt-auto">
                      <div>
                        <span className="text-white font-semibold text-sm">₹{product.price.toLocaleString()}</span>
                        <span className="text-white/25 text-[10px] line-through ml-1.5">₹{product.originalPrice.toLocaleString()}</span>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-400 text-[10px]">
                        ★ <span className="text-white/40 ml-0.5">{product.rating}</span>
                      </div>
                    </div>
                    {/* CTA */}
                    <div
                      className="w-full text-center py-1.5 rounded-xl text-[11px] font-semibold mt-0.5 transition-all"
                      style={{ background: `${pInfo?.color}15`, color: pInfo?.color, border: `1px solid ${pInfo?.border}` }}
                    >
                      View on {pInfo?.shortName} →
                    </div>
                  </div>
                </a>
              );
            })}
          </div>

          {/* Load more */}
          {page < totalPages && (
            <div className="flex justify-center mt-10">
              <button
                onClick={() => setPage(p => p + 1)}
                className="px-8 py-3 rounded-full border border-white/15 text-white/70 text-sm font-medium hover:bg-white/5 hover:border-white/30 transition-all"
              >
                Load more · {filtered.length - paged.length} remaining
              </button>
            </div>
          )}
        </>
      )}

      {/* Disconnected platforms upsell */}
      {PLATFORMS.filter(p => !connected[p.id]).length > 0 && (
        <div className="mt-12 p-6 rounded-2xl border border-dashed border-white/10 text-center">
          <p className="text-white/35 text-sm mb-4">
            Connect {PLATFORMS.filter(p => !connected[p.id]).map(p => p.name).join(', ')} for more picks
          </p>
          <div className="flex justify-center gap-3 flex-wrap">
            {PLATFORMS.filter(p => !connected[p.id]).map(p => (
              <button
                key={p.id}
                onClick={() => toggleConnect(p.id)}
                disabled={connecting === p.id}
                className="px-4 py-2 rounded-full text-xs font-semibold border transition-all"
                style={{ color: p.color, borderColor: p.border, background: p.bg }}
              >
                {connecting === p.id ? 'Connecting…' : `${p.icon} Connect ${p.shortName}`}
              </button>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
