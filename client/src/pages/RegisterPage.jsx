import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import api from '../services/api.js';

export default function RegisterPage() {
  const [form, setForm]       = useState({ fullName: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const navigate               = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setLoading(true);
    try {
      await api.post('/auth/register', form);
      toast.success('Account created! Please check your email to verify.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-16">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 right-1/4 w-[500px] h-[500px] bg-brand-500/8 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-indigo-500/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-md relative animate-slide-up">
        <div className="text-center mb-8">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-brand-grad items-center justify-center shadow-brand mb-4">
            <span className="text-2xl font-bold text-white">W</span>
          </div>
          <h1 className="font-display font-bold text-3xl mb-2">Join Wardrobe Circle</h1>
          <p className="text-white/50 text-sm">Rent, lend, buy & swap fashion sustainably</p>
        </div>

        <div className="glass-card p-8">
          {import.meta.env.VITE_API_URL ? (
            <a href={`${import.meta.env.VITE_API_URL}/auth/google`}
               className="btn-secondary w-full mb-6 gap-3">
              <GoogleIcon />
              Continue with Google
            </a>
          ) : (
            <button disabled className="btn-secondary w-full mb-6 gap-3 opacity-40 cursor-not-allowed">
              <GoogleIcon />
              Continue with Google
            </button>
          )}

          <div className="flex items-center gap-4 mb-6">
            <div className="divider" />
            <span className="text-white/30 text-xs flex-shrink-0">or register with email</span>
            <div className="divider" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-white/60 mb-1.5">Full Name</label>
              <input id="fullName" type="text" required className="input-field"
                placeholder="Jane Doe"
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1.5">Email address</label>
              <input id="email" type="email" required className="input-field"
                placeholder="you@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="block text-sm text-white/60 mb-1.5">Password</label>
              <input id="password" type="password" required minLength={8} className="input-field"
                placeholder="Min 8 characters"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <p className="text-xs text-white/30 mt-1.5">At least 8 characters</p>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full mt-2" id="register-submit-btn">
              {loading
                ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                : 'Create Account'}
            </button>
          </form>

          <p className="text-center text-xs text-white/30 mt-5">
            By joining, you agree to our{' '}
            <span className="text-brand-400 cursor-pointer">Terms</span> &{' '}
            <span className="text-brand-400 cursor-pointer">Privacy Policy</span>
          </p>
        </div>

        <p className="text-center text-sm text-white/40 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-400 hover:text-brand-300 transition-colors font-medium">
            Sign in →
          </Link>
        </p>
      </div>
    </div>
  );
}

const GoogleIcon = () => (
  <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
  </svg>
);
