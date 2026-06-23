import { Link, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore.js';

export default function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="fixed top-0 inset-x-0 z-40 bg-gradient-to-b from-[#0A0A0A] to-transparent py-6 px-6 sm:px-12 pointer-events-none">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group pointer-events-auto">
          <div className="w-8 h-8 rounded-full bg-[#C2A578] shadow-[0_0_15px_rgba(194,165,120,0.4)]"></div>
          <span className="font-serif text-2xl tracking-wide text-white group-hover:text-white/80 transition-colors">
            Wardrobe Circle
          </span>
        </Link>

        {/* Right Actions (Auth only, since main nav is at the bottom now) */}
        <div className="flex items-center gap-6 pointer-events-auto">
          {!user ? (
            <>
              <Link to="/login" className="text-sm text-white/60 hover:text-white font-medium transition-colors">Sign in</Link>
              <Link to="/register" className="bg-white text-black px-6 py-2.5 rounded-full text-sm font-semibold hover:bg-white/90 transition-all">Join</Link>
            </>
          ) : (
            <button onClick={handleLogout} className="text-sm text-white/60 hover:text-white font-medium transition-colors">
              Sign out
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
