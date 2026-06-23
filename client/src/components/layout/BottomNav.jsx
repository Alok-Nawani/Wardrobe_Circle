import { NavLink, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore.js';

const NavItem = ({ to, icon, label }) => {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `flex items-center justify-center gap-2 px-4 py-2 rounded-full transition-all duration-300
        ${isActive ? 'bg-white text-black' : 'text-white/50 hover:text-white'}`
      }
    >
      <span className="text-lg">{icon}</span>
      <span className="text-sm font-medium">{label}</span>
    </NavLink>
  );
};

export default function BottomNav() {
  const { logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50">
      <nav className="flex items-center gap-1 p-2 bg-[#111111] border border-white/10 rounded-full shadow-2xl backdrop-blur-xl">
        <NavItem to="/listings"    icon="🧭" label="Explore" />
        <NavItem to="/digital-twin" icon="👕" label="Closet" />
        <NavItem to="/ai-stylist"  icon="✨" label="Stylist" />
        <NavItem to="/shop"        icon="🛍️" label="Shop" />
        <NavItem to="/profile"     icon="👤" label="Me" />

        {/* Subtle separator */}
        <div className="w-[1px] h-6 bg-white/10 mx-1" />

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="p-2 text-white/30 hover:text-white/70 transition-colors"
          title="Log out"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
            <polyline points="16 17 21 12 16 7" />
            <line x1="21" y1="12" x2="9" y2="12" />
          </svg>
        </button>
      </nav>
    </div>
  );
}
