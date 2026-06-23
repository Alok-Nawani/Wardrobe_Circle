import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../services/api.js';
import useAuthStore from '../store/authStore.js';

const STATUS_COLORS = {
  pending:   { bg: 'bg-yellow-500/15', text: 'text-yellow-400', border: 'border-yellow-500/30', label: '⏳ Pending' },
  confirmed: { bg: 'bg-blue-500/15',   text: 'text-blue-400',   border: 'border-blue-500/30',   label: '✅ Confirmed' },
  active:    { bg: 'bg-green-500/15',  text: 'text-green-400',  border: 'border-green-500/30',  label: '🔄 Active' },
  completed: { bg: 'bg-white/8',       text: 'text-white/50',   border: 'border-white/10',      label: '✓ Completed' },
  cancelled: { bg: 'bg-red-500/15',    text: 'text-red-400',    border: 'border-red-500/30',    label: '✕ Cancelled' },
};

const DUMMY_RENTALS = {
  renting: [
    {
      _id: 'r1', status: 'confirmed',
      listing: {
        _id: 'demo-1', title: 'Royal Blue Banarasi Sherwani',
        images: [{ url: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=300&q=80' }],
        rentalPrice: { daily: 850 },
      },
      lender: { fullName: 'Alok Nawani', avatar: 'https://i.pravatar.cc/150?u=alok' },
      startDate: new Date(Date.now() + 86400000 * 2).toISOString(),
      endDate:   new Date(Date.now() + 86400000 * 5).toISOString(),
      totalAmount: 2550, platformFee: 128,
      rentalDays: 3,
    },
    {
      _id: 'r2', status: 'active',
      listing: {
        _id: 'demo-2', title: 'Sky Blue Kurta Set',
        images: [{ url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?w=300&q=80' }],
        rentalPrice: { daily: 499 },
      },
      lender: { fullName: 'Priya Sharma', avatar: 'https://i.pravatar.cc/150?u=priya' },
      startDate: new Date(Date.now() - 86400000).toISOString(),
      endDate:   new Date(Date.now() + 86400000 * 2).toISOString(),
      totalAmount: 1497, platformFee: 75,
      rentalDays: 3,
    },
    {
      _id: 'r3', status: 'completed',
      listing: {
        _id: 'demo-3', title: 'Pine Green Blazer Suit',
        images: [{ url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=300&q=80' }],
        rentalPrice: { daily: 650 },
      },
      lender: { fullName: 'Ananya Singh', avatar: 'https://i.pravatar.cc/150?u=ananya' },
      startDate: new Date(Date.now() - 86400000 * 10).toISOString(),
      endDate:   new Date(Date.now() - 86400000 * 7).toISOString(),
      totalAmount: 1950, platformFee: 98,
      rentalDays: 3,
    },
  ],
  lending: [
    {
      _id: 'l1', status: 'pending',
      listing: {
        _id: 'demo-4', title: 'Maroon Lehenga Set',
        images: [{ url: 'https://images.unsplash.com/photo-1610189180872-4cf78e1c8cff?w=300&q=80' }],
        rentalPrice: { daily: 1200 },
      },
      renter: { fullName: 'Rahul Mehta', avatar: 'https://i.pravatar.cc/150?u=rahul' },
      startDate: new Date(Date.now() + 86400000 * 5).toISOString(),
      endDate:   new Date(Date.now() + 86400000 * 7).toISOString(),
      totalAmount: 2400, platformFee: 120,
      rentalDays: 2,
    },
    {
      _id: 'l2', status: 'active',
      listing: {
        _id: 'demo-5', title: 'Gold Embroidered Saree',
        images: [{ url: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=300&q=80' }],
        rentalPrice: { daily: 800 },
      },
      renter: { fullName: 'Kavya Reddy', avatar: 'https://i.pravatar.cc/150?u=kavya' },
      startDate: new Date(Date.now() - 86400000).toISOString(),
      endDate:   new Date(Date.now() + 86400000).toISOString(),
      totalAmount: 1600, platformFee: 80,
      rentalDays: 2,
    },
  ],
};

function RentalCard({ rental, mode, onAccept, onCancel }) {
  const navigate = useNavigate();
  const s = STATUS_COLORS[rental.status] || STATUS_COLORS.pending;
  const otherParty = mode === 'renting' ? rental.lender : rental.renter;

  const startDate = new Date(rental.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
  const endDate   = new Date(rental.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });

  return (
    <div className="glass-card p-5 hover:shadow-brand-sm transition-all duration-300">
      <div className="flex gap-4">
        {/* Image */}
        <div className="relative flex-shrink-0">
          <img
            src={rental.listing.images[0]?.url}
            alt={rental.listing.title}
            className="w-20 h-20 rounded-xl object-cover"
          />
          <span className={`absolute -top-2 -right-2 px-2 py-0.5 rounded-full text-[10px] font-bold border ${s.bg} ${s.text} ${s.border}`}>
            {s.label}
          </span>
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-sm leading-tight truncate">{rental.listing.title}</h3>
          <div className="flex items-center gap-2 mt-1">
            <img src={otherParty?.avatar} alt="" className="w-5 h-5 rounded-full" />
            <span className="text-white/50 text-xs">{mode === 'renting' ? 'From' : 'To'} {otherParty?.fullName}</span>
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-white/40">
            <span>📅 {startDate} → {endDate}</span>
            <span>({rental.rentalDays} days)</span>
          </div>
          <div className="flex items-center justify-between mt-2">
            <span className="font-bold text-brand-300">₹{rental.totalAmount.toLocaleString('en-IN')}</span>
            <div className="flex gap-2">
              {rental.status === 'pending' && mode === 'lending' && (
                <>
                  <button
                    onClick={() => onAccept(rental._id)}
                    className="px-3 py-1 bg-green-500/20 text-green-400 rounded-lg text-xs hover:bg-green-500/30 transition-colors border border-green-500/30"
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => onCancel(rental._id)}
                    className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs hover:bg-red-500/30 transition-colors border border-red-500/30"
                  >
                    Decline
                  </button>
                </>
              )}
              {rental.status === 'pending' && mode === 'renting' && (
                <button
                  onClick={() => onCancel(rental._id)}
                  className="px-3 py-1 bg-red-500/20 text-red-400 rounded-lg text-xs hover:bg-red-500/30 transition-colors border border-red-500/30"
                >
                  Cancel
                </button>
              )}
              {(rental.status === 'confirmed' || rental.status === 'active') && (
                <button
                  onClick={() => navigate(`/messages/${rental._id}`)}
                  className="px-3 py-1 bg-brand-500/20 text-brand-300 rounded-lg text-xs hover:bg-brand-500/30 transition-colors border border-brand-500/30"
                >
                  💬 Chat
                </button>
              )}
              {rental.status === 'completed' && mode === 'renting' && (
                <button
                  className="px-3 py-1 bg-yellow-500/20 text-yellow-400 rounded-lg text-xs hover:bg-yellow-500/30 transition-colors border border-yellow-500/30"
                  onClick={() => toast('Review feature coming soon!')}
                >
                  ⭐ Review
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function MyRentalsPage() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('renting');
  const [rentals, setRentals] = useState(DUMMY_RENTALS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchRentals = async () => {
      setLoading(true);
      try {
        const [rentingRes, lendingRes] = await Promise.all([
          api.get('/rentals?role=renter'),
          api.get('/rentals?role=lender'),
        ]);
        setRentals({
          renting: rentingRes.data.data?.length ? rentingRes.data.data : DUMMY_RENTALS.renting,
          lending: lendingRes.data.data?.length ? lendingRes.data.data : DUMMY_RENTALS.lending,
        });
      } catch {
        // Use dummy data
      } finally {
        setLoading(false);
      }
    };
    fetchRentals();
  }, []);

  const handleAccept = async (id) => {
    try {
      await api.patch(`/rentals/${id}/confirm`);
      setRentals(prev => ({
        ...prev,
        lending: prev.lending.map(r => r._id === id ? { ...r, status: 'confirmed' } : r),
      }));
      toast.success('✅ Rental confirmed!');
    } catch {
      toast.error('Failed to confirm');
    }
  };

  const handleCancel = async (id) => {
    try {
      await api.patch(`/rentals/${id}/cancel`);
      setRentals(prev => ({
        renting: prev.renting.map(r => r._id === id ? { ...r, status: 'cancelled' } : r),
        lending:  prev.lending.map(r =>  r._id === id ? { ...r, status: 'cancelled' } : r),
      }));
      toast.success('Rental cancelled');
    } catch {
      toast.error('Failed to cancel');
    }
  };

  const current = rentals[activeTab] || [];
  const stats = {
    active:    current.filter(r => r.status === 'active').length,
    pending:   current.filter(r => r.status === 'pending').length,
    completed: current.filter(r => r.status === 'completed').length,
    earnings:  rentals.lending
      .filter(r => r.status === 'completed')
      .reduce((s, r) => s + r.totalAmount, 0),
  };

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl">My Rentals</h1>
        <p className="text-white/50 mt-1">Track your rentals and lending activity</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Active', value: stats.active, icon: '🔄', color: 'text-green-400' },
          { label: 'Pending',  value: stats.pending,   icon: '⏳', color: 'text-yellow-400' },
          { label: 'Completed', value: stats.completed, icon: '✅', color: 'text-blue-400' },
          { label: 'Earned', value: `₹${stats.earnings.toLocaleString('en-IN')}`, icon: '💰', color: 'text-brand-300' },
        ].map(s => (
          <div key={s.label} className="glass-card p-4 text-center">
            <p className="text-2xl mb-1">{s.icon}</p>
            <p className={`font-bold text-xl ${s.color}`}>{s.value}</p>
            <p className="text-white/40 text-xs">{s.label}</p>
          </div>
        ))}
      </div>

      {/* Tab switcher */}
      <div className="flex gap-2 p-1 bg-white/5 rounded-xl mb-6 w-fit">
        {[
          { id: 'renting', label: `Renting (${rentals.renting?.length || 0})` },
          { id: 'lending', label: `Lending (${rentals.lending?.length || 0})` },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-brand-500 text-white'
                : 'text-white/50 hover:text-white'
            }`}
          >{tab.label}</button>
        ))}
      </div>

      {/* Rental list */}
      {loading ? (
        <div className="flex justify-center py-12">
          <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : current.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <p className="text-5xl mb-4">{activeTab === 'renting' ? '🛍️' : '👔'}</p>
          <h3 className="font-semibold text-xl mb-2">
            {activeTab === 'renting' ? 'No rentals yet' : 'Not lending anything yet'}
          </h3>
          <p className="text-white/40 text-sm mb-5">
            {activeTab === 'renting'
              ? 'Explore nearby fashion and rent your first piece!'
              : 'List items from your wardrobe and start earning!'}
          </p>
          <Link
            to={activeTab === 'renting' ? '/listings' : '/create-listing'}
            className="btn-primary"
          >
            {activeTab === 'renting' ? 'Browse Listings' : 'List an Item'}
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {current.map(rental => (
            <RentalCard
              key={rental._id}
              rental={rental}
              mode={activeTab}
              onAccept={handleAccept}
              onCancel={handleCancel}
            />
          ))}
        </div>
      )}
    </div>
  );
}
