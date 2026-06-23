import { useState } from 'react';
import { Link } from 'react-router-dom';
import useAuthStore from '../store/authStore.js';
import alokAvatar from '../assets/alok_avatar.png';

// ─── Dummy User Profile Data ──────────────────────────────────────────────────
const DUMMY_USER = {
  name: 'Alok Nawani',
  username: '@alok.n',
  avatar: alokAvatar,
  coverImage: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=400&fit=crop',
  bio: 'Sustainable fashion lover • Mumbai • I rent so clothes live longer 🌿',
  location: 'Bandra West, Mumbai',
  memberSince: 'March 2024',
  verified: true,
  stats: {
    itemsOwned: 24,
    itemsListed: 6,
    rentalsCompleted: 18,
    earned: 12480,
    savedCO2: 47,
    rating: 4.9,
    reviews: 14,
    followers: 312,
    following: 89,
  },
  badges: [
    { icon: '🌿', label: 'Eco Warrior', desc: 'Saved 47kg CO₂' },
    { icon: '⭐', label: 'Top Lender', desc: '4.9 avg rating' },
    { icon: '🔥', label: 'Trending', desc: '5 active rentals' },
    { icon: '💎', label: 'Premium', desc: 'Member since 2024' },
  ],
};

const DUMMY_ACTIVE_RENTALS = [
  {
    id: 'r1',
    item: 'Gold Lehenga Choli',
    renter: 'Priya S.',
    renterAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=60&h=60&fit=crop&crop=face',
    image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=200&h=250&fit=crop',
    status: 'Active',
    statusColor: '#4CAF50',
    startDate: 'Jun 20',
    endDate: 'Jun 25',
    earning: 999,
    daysLeft: 2,
  },
  {
    id: 'r2',
    item: 'Ivory Organza Saree',
    renter: 'Meera K.',
    renterAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=60&h=60&fit=crop&crop=face',
    image: 'https://images.unsplash.com/photo-1583316174775-bd6dc0e9f298?w=200&h=250&fit=crop',
    status: 'Pending',
    statusColor: '#FF9900',
    startDate: 'Jun 27',
    endDate: 'Jun 30',
    earning: 350,
    daysLeft: 4,
  },
];

const DUMMY_REVIEWS = [
  {
    id: 'rv1',
    reviewer: 'Sneha R.',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&h=60&fit=crop&crop=face',
    rating: 5,
    date: 'Jun 15, 2024',
    text: 'Absolutely beautiful lehenga! Perfect condition, exactly as described. Alok was super responsive and the pick-up was seamless. Would rent again!',
    item: 'Gold Lehenga Choli',
  },
  {
    id: 'rv2',
    reviewer: 'Karan P.',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&h=60&fit=crop&crop=face',
    rating: 5,
    date: 'May 28, 2024',
    text: 'Great experience! Clothes were clean and well-maintained. Alok is a trustworthy lender.',
    item: 'Midnight Blue Blazer',
  },
  {
    id: 'rv3',
    reviewer: 'Pooja D.',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=60&h=60&fit=crop&crop=face',
    rating: 5,
    date: 'Apr 12, 2024',
    text: 'The saree was gorgeous and in excellent shape. Very easy process, highly recommend!',
    item: 'Ivory Organza Saree',
  },
];

const DUMMY_RECENT_ACTIVITY = [
  { icon: '💰', text: 'Earned ₹999 from Gold Lehenga rental', time: '2 days ago', color: '#4CAF50' },
  { icon: '⭐', text: 'Received 5★ review from Sneha R.', time: '4 days ago', color: '#FF9900' },
  { icon: '👗', text: 'Added "Velvet Blazer" to your closet', time: '1 week ago', color: '#C2A578' },
  { icon: '🛍️', text: 'Rented "Floral Maxi Dress" from Ayesha T.', time: '2 weeks ago', color: '#7C3AED' },
  { icon: '💚', text: 'Saved 3.2kg CO₂ from outfit rentals', time: '3 weeks ago', color: '#10B981' },
];

const TABS = ['Overview', 'Rentals', 'Reviews', 'Settings'];

export default function ProfilePage() {
  const { user, isAuth, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState('Overview');
  const [editMode, setEditMode] = useState(false);

  // Use real user if authenticated, else show demo profile
  const profile = isAuth && user ? {
    name: user.name || 'User',
    username: `@${user.name?.toLowerCase().replace(/\s+/g, '.') || 'user'}`,
    avatar: user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || 'U')}&background=C2A578&color=000&size=200`,
    bio: user.bio || 'Fashion lover on Wardrobe Circle 🌿',
    location: user.location?.displayArea || user.location?.city || (typeof user.location === 'string' ? user.location : 'Mumbai'),
    memberSince: 'Recently joined',
    verified: false,
    stats: { itemsOwned: 0, itemsListed: 0, rentalsCompleted: 0, earned: 0, savedCO2: 0, rating: 0, reviews: 0, followers: 0, following: 0 },
    badges: [],
  } : DUMMY_USER;

  return (
    <div className="min-h-[calc(100vh-160px)]">

      {/* Cover Image */}
      <div className="relative h-44 md:h-56 overflow-hidden">
        <img
          src={profile.coverImage || 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&h=400&fit=crop'}
          alt="Cover"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#0A0A0A]/30 to-[#0A0A0A]" />
      </div>

      <div className="page-container">
        {/* Profile Header */}
        <div className="relative -mt-16 mb-8">
          <div className="flex items-end justify-between gap-4">
            {/* Avatar */}
            <div className="relative">
              <img
                src={profile.avatar}
                alt={profile.name}
                className="w-28 h-28 rounded-full border-4 border-[#0A0A0A] object-cover shadow-2xl"
              />
              {profile.verified && (
                <div className="absolute bottom-1 right-1 bg-[#C2A578] rounded-full p-1">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="white">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" strokeWidth="2" stroke="white" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex gap-3 pb-2">
              <button
                onClick={() => setEditMode(!editMode)}
                className="px-5 py-2 rounded-full text-sm font-semibold border border-white/15 text-white/70 hover:bg-white/5 hover:border-white/30 transition-all"
              >
                {editMode ? 'Cancel' : 'Edit Profile'}
              </button>
              <button
                onClick={logout}
                className="px-5 py-2 rounded-full text-sm font-semibold bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
              >
                Sign out
              </button>
            </div>
          </div>

          {/* Name & Bio */}
          <div className="mt-4">
            <div className="flex items-center gap-2">
              <h1 className="font-serif text-3xl text-white">{profile.name}</h1>
              {profile.verified && <span className="text-[#C2A578] text-xs border border-[#C2A578]/30 px-2 py-0.5 rounded-full">Verified</span>}
            </div>
            <p className="text-white/40 text-sm mt-0.5">{profile.username}</p>
            <p className="text-white/60 text-sm mt-2 max-w-md">{profile.bio}</p>
            <div className="flex items-center gap-4 mt-3">
              <div className="flex items-center gap-1 text-white/40 text-xs">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>
                {profile.location}
              </div>
              <div className="text-white/25 text-xs">Member since {profile.memberSince}</div>
            </div>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-4 md:grid-cols-8 gap-3 mb-10">
          {[
            { label: 'Items Owned',   value: profile.stats.itemsOwned,        suffix: '' },
            { label: 'Listed',        value: profile.stats.itemsListed,        suffix: '' },
            { label: 'Rentals',       value: profile.stats.rentalsCompleted,   suffix: '' },
            { label: 'Earned',        value: `₹${profile.stats.earned?.toLocaleString() || 0}`, suffix: '' },
            { label: 'CO₂ Saved',    value: profile.stats.savedCO2,           suffix: 'kg' },
            { label: 'Rating',        value: profile.stats.rating || '—',      suffix: profile.stats.rating ? '★' : '' },
            { label: 'Followers',     value: profile.stats.followers,          suffix: '' },
            { label: 'Following',     value: profile.stats.following,          suffix: '' },
          ].map(stat => (
            <div key={stat.label} className="p-3 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
              <p className="font-serif text-xl text-white leading-tight">{stat.value}{stat.suffix}</p>
              <p className="text-white/35 text-[10px] mt-0.5 uppercase tracking-wider">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Badges */}
        {profile.badges.length > 0 && (
          <div className="flex gap-3 mb-10 flex-wrap">
            {profile.badges.map(badge => (
              <div key={badge.label} className="flex items-center gap-2 px-4 py-2 rounded-full border border-[#C2A578]/25 bg-[#C2A578]/8">
                <span className="text-base">{badge.icon}</span>
                <div>
                  <p className="text-[#C2A578] text-xs font-bold">{badge.label}</p>
                  <p className="text-white/35 text-[10px]">{badge.desc}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 p-1 bg-[#1A1A1A] rounded-full border border-white/5 w-fit mb-10">
          {TABS.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-5 py-2 rounded-full text-sm font-medium transition-all ${
                activeTab === tab ? 'bg-[#2A2A2A] text-white shadow-sm' : 'text-white/40 hover:text-white/70'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* ── Tab: Overview ── */}
        {activeTab === 'Overview' && (
          <div className="grid md:grid-cols-3 gap-6 pb-12">
            {/* Recent Activity */}
            <div className="md:col-span-2 space-y-4">
              <h2 className="font-serif text-2xl text-white mb-6">Recent Activity</h2>
              {DUMMY_RECENT_ACTIVITY.map((a, i) => (
                <div key={i} className="flex items-center gap-4 p-4 rounded-2xl border border-white/6 bg-white/[0.02]">
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
                    style={{ background: `${a.color}15`, border: `1px solid ${a.color}30` }}
                  >
                    {a.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white/80 text-sm leading-snug">{a.text}</p>
                    <p className="text-white/30 text-xs mt-0.5">{a.time}</p>
                  </div>
                </div>
              ))}

              {/* Sustainability Widget */}
              <div className="mt-8 p-6 rounded-3xl border border-emerald-500/20 bg-emerald-500/5">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">🌿</span>
                  <h3 className="font-serif text-xl text-white">Your Eco Impact</h3>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center">
                    <p className="font-serif text-3xl text-emerald-400">47</p>
                    <p className="text-white/40 text-xs mt-1">kg CO₂ saved</p>
                  </div>
                  <div className="text-center">
                    <p className="font-serif text-3xl text-emerald-400">18</p>
                    <p className="text-white/40 text-xs mt-1">garments circled</p>
                  </div>
                  <div className="text-center">
                    <p className="font-serif text-3xl text-emerald-400">₹12k</p>
                    <p className="text-white/40 text-xs mt-1">community saved</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Links sidebar */}
            <div className="space-y-4">
              <h2 className="font-serif text-2xl text-white mb-6">Quick Actions</h2>
              {[
                { icon: '👕', label: 'My Closet', sub: '24 items', to: '/digital-twin', color: '#C2A578' },
                { icon: '🧭', label: 'Explore Nearby', sub: '50+ listings', to: '/listings', color: '#2196F3' },
                { icon: '✨', label: 'AI Stylist', sub: 'Get outfit ideas', to: '/ai-stylist', color: '#7C3AED' },
                { icon: '🛍️', label: 'Shop Gaps', sub: '120 recommendations', to: '/shop', color: '#FF9900' },
                { icon: '💬', label: 'Messages', sub: '2 unread', to: '/messages', color: '#4CAF50' },
                { icon: '❤️', label: 'Wishlist', sub: '8 saved', to: '/wishlist', color: '#EC4899' },
              ].map(item => (
                <Link
                  key={item.label}
                  to={item.to}
                  className="flex items-center gap-3 p-4 rounded-2xl border border-white/6 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.04] transition-all group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-lg shrink-0"
                    style={{ background: `${item.color}15`, border: `1px solid ${item.color}25` }}
                  >
                    {item.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-white text-sm font-medium">{item.label}</p>
                    <p className="text-white/35 text-xs">{item.sub}</p>
                  </div>
                  <svg className="text-white/20 group-hover:text-white/50 transition-colors" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="9 18 15 12 9 6" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* ── Tab: Rentals ── */}
        {activeTab === 'Rentals' && (
          <div className="pb-12">
            <h2 className="font-serif text-2xl text-white mb-6">Active Rentals</h2>
            {DUMMY_ACTIVE_RENTALS.length === 0 ? (
              <div className="py-16 text-center border border-white/8 rounded-3xl">
                <p className="text-white/40">No active rentals right now.</p>
                <Link to="/listings" className="text-[#C2A578] text-sm underline underline-offset-4 mt-2 block">Explore to start renting</Link>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-5">
                {DUMMY_ACTIVE_RENTALS.map(rental => (
                  <div key={rental.id} className="flex gap-4 p-4 rounded-2xl border border-white/8 bg-white/[0.02]">
                    <img src={rental.image} alt={rental.item} className="w-20 h-28 rounded-xl object-cover shrink-0" />
                    <div className="flex flex-col gap-1.5 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-serif text-white text-base truncate">{rental.item}</h3>
                        <span
                          className="text-[10px] font-bold px-2.5 py-0.5 rounded-full shrink-0"
                          style={{ color: rental.statusColor, background: `${rental.statusColor}18`, border: `1px solid ${rental.statusColor}30` }}
                        >
                          {rental.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <img src={rental.renterAvatar} alt={rental.renter} className="w-5 h-5 rounded-full" />
                        <span className="text-white/50 text-xs">{rental.renter}</span>
                      </div>
                      <p className="text-white/35 text-xs">{rental.startDate} → {rental.endDate}</p>
                      <div className="flex items-center justify-between mt-auto">
                        <span className="text-emerald-400 font-semibold text-sm">+₹{rental.earning}</span>
                        <span className="text-white/30 text-xs">{rental.daysLeft} days left</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Rental History Stats */}
            <div className="mt-8 grid grid-cols-3 gap-4">
              <div className="p-5 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
                <p className="font-serif text-3xl text-white">18</p>
                <p className="text-white/35 text-xs mt-1 uppercase tracking-wider">Completed</p>
              </div>
              <div className="p-5 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
                <p className="font-serif text-3xl text-[#C2A578]">₹12,480</p>
                <p className="text-white/35 text-xs mt-1 uppercase tracking-wider">Total Earned</p>
              </div>
              <div className="p-5 rounded-2xl border border-white/8 bg-white/[0.02] text-center">
                <p className="font-serif text-3xl text-white">4.9 ★</p>
                <p className="text-white/35 text-xs mt-1 uppercase tracking-wider">Avg Rating</p>
              </div>
            </div>
          </div>
        )}

        {/* ── Tab: Reviews ── */}
        {activeTab === 'Reviews' && (
          <div className="pb-12">
            {/* Rating summary */}
            <div className="flex items-center gap-8 mb-8 p-6 rounded-2xl border border-white/8 bg-white/[0.02]">
              <div className="text-center">
                <p className="font-serif text-6xl text-white">4.9</p>
                <div className="flex gap-0.5 justify-center mt-1">
                  {[1,2,3,4,5].map(s => (
                    <span key={s} className="text-amber-400 text-xl">★</span>
                  ))}
                </div>
                <p className="text-white/35 text-xs mt-1">{DUMMY_REVIEWS.length} reviews</p>
              </div>
              <div className="flex-1 space-y-2">
                {[5,4,3,2,1].map(stars => {
                  const count = stars === 5 ? 12 : stars === 4 ? 2 : 0;
                  const pct = count / 14 * 100;
                  return (
                    <div key={stars} className="flex items-center gap-3">
                      <span className="text-white/40 text-xs w-4">{stars}★</span>
                      <div className="flex-1 bg-white/8 rounded-full h-1.5 overflow-hidden">
                        <div className="bg-amber-400 h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-white/30 text-xs w-4">{count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4">
              {DUMMY_REVIEWS.map(review => (
                <div key={review.id} className="p-5 rounded-2xl border border-white/8 bg-white/[0.02]">
                  <div className="flex items-center gap-3 mb-3">
                    <img src={review.avatar} alt={review.reviewer} className="w-10 h-10 rounded-full object-cover" />
                    <div className="flex-1">
                      <p className="text-white text-sm font-medium">{review.reviewer}</p>
                      <p className="text-white/35 text-xs">{review.date} · {review.item}</p>
                    </div>
                    <div className="flex gap-0.5">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <span key={i} className="text-amber-400 text-sm">★</span>
                      ))}
                    </div>
                  </div>
                  <p className="text-white/60 text-sm leading-relaxed">{review.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Tab: Settings ── */}
        {activeTab === 'Settings' && (
          <div className="pb-12 max-w-xl space-y-6">
            <h2 className="font-serif text-2xl text-white mb-6">Account Settings</h2>

            {/* Edit profile form */}
            <div className="p-6 rounded-2xl border border-white/8 bg-white/[0.02] space-y-4">
              <h3 className="text-white font-medium mb-2">Profile Info</h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-white/40 text-xs mb-1 block">Full Name</label>
                  <input defaultValue={profile.name} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/25 transition-colors" />
                </div>
                <div>
                  <label className="text-white/40 text-xs mb-1 block">Username</label>
                  <input defaultValue={profile.username} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/25 transition-colors" />
                </div>
              </div>
              <div>
                <label className="text-white/40 text-xs mb-1 block">Bio</label>
                <textarea rows={3} defaultValue={profile.bio} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/25 transition-colors resize-none" />
              </div>
              <div>
                <label className="text-white/40 text-xs mb-1 block">Location</label>
                <input defaultValue={profile.location} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-white/25 transition-colors" />
              </div>
              <button className="w-full py-2.5 rounded-xl bg-white text-black text-sm font-semibold hover:bg-white/90 transition-colors">
                Save Changes
              </button>
            </div>

            {/* Notification Preferences */}
            <div className="p-6 rounded-2xl border border-white/8 bg-white/[0.02] space-y-4">
              <h3 className="text-white font-medium mb-2">Notifications</h3>
              {[
                { label: 'New rental requests', enabled: true },
                { label: 'Messages', enabled: true },
                { label: 'AI stylist suggestions', enabled: true },
                { label: 'Nearby listing alerts', enabled: false },
                { label: 'Weekly wardrobe report', enabled: true },
              ].map(notif => (
                <div key={notif.label} className="flex items-center justify-between">
                  <span className="text-white/60 text-sm">{notif.label}</span>
                  <button
                    className={`w-10 h-5 rounded-full transition-all relative ${notif.enabled ? 'bg-[#C2A578]' : 'bg-white/10'}`}
                  >
                    <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-all ${notif.enabled ? 'right-0.5' : 'left-0.5'}`} />
                  </button>
                </div>
              ))}
            </div>

            {/* Connected Platforms */}
            <div className="p-6 rounded-2xl border border-white/8 bg-white/[0.02]">
              <h3 className="text-white font-medium mb-4">Connected Platforms</h3>
              <div className="space-y-3">
                {[
                  { name: 'Amazon Fashion', icon: '🛒', color: '#FF9900', connected: true },
                  { name: 'Myntra', icon: '👗', color: '#FF3F6C', connected: true },
                  { name: 'Flipkart', icon: '🛍️', color: '#2874F0', connected: false },
                  { name: 'Google Account', icon: '🔑', color: '#4285F4', connected: true },
                ].map(item => (
                  <div key={item.name} className="flex items-center justify-between py-1">
                    <div className="flex items-center gap-3">
                      <span className="text-lg">{item.icon}</span>
                      <span className="text-white/70 text-sm">{item.name}</span>
                    </div>
                    <span
                      className="text-xs font-medium px-3 py-1 rounded-full"
                      style={item.connected ? { color: item.color, background: `${item.color}15`, border: `1px solid ${item.color}25` }
                        : { color: 'rgba(255,255,255,0.3)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                    >
                      {item.connected ? 'Connected' : 'Connect'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Danger zone */}
            <div className="p-6 rounded-2xl border border-red-500/15 bg-red-500/5">
              <h3 className="text-red-400/80 font-medium mb-4">Danger Zone</h3>
              <div className="space-y-3">
                <button className="w-full py-2.5 rounded-xl border border-red-500/20 text-red-400/70 text-sm hover:bg-red-500/10 transition-colors">
                  Sign Out of All Devices
                </button>
                <button className="w-full py-2.5 rounded-xl border border-red-500/30 text-red-400 text-sm hover:bg-red-500/15 transition-colors">
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
