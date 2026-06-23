import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api.js';
import { toast } from 'react-hot-toast';
import useAuthStore from '../store/authStore.js';

export default function AIStylistPage() {
  const { user } = useAuthStore();
  const [occasion, setOccasion] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const handleGenerate = async (e) => {
    e.preventDefault();
    if (!occasion) return;
    setLoading(true);

    try {
      // Use user's saved location or a default one if not set
      const lat = user?.location?.coordinates?.[1] || 19.0760;
      const lng = user?.location?.coordinates?.[0] || 72.8777;

      const { data } = await api.post('/ai/stylist', { occasion, lat, lng });
      setResult(data.data);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to generate outfit');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container py-12 max-w-4xl">
      <div className="text-center mb-12">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-grad shadow-brand mb-6 text-2xl">
          ✨
        </div>
        <h1 className="section-heading text-4xl mb-3">AI Personal Stylist</h1>
        <p className="text-white/50 text-sm max-w-xl mx-auto">
          Describe your upcoming event. Our AI will analyze your local weather and build the perfect look using your Digital Twin Closet, while suggesting missing capsule pieces.
        </p>
      </div>

      {/* Input Form */}
      <form onSubmit={handleGenerate} className="glass-card p-6 flex flex-col md:flex-row gap-4 mb-10">
        <input
          type="text"
          placeholder="e.g., A formal winter wedding in Delhi..."
          className="input-field flex-1 text-base py-4"
          value={occasion}
          onChange={(e) => setOccasion(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading || !occasion}
          className="btn-primary py-4 px-8 whitespace-nowrap"
        >
          {loading ? 'Styling...' : 'Dress Me Up'}
        </button>
      </form>

      {/* Result Area */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Weather Context */}
            <div className="glass-card p-4 flex items-center justify-between bg-surface-800">
              <span className="text-sm font-medium">Local Weather Context</span>
              <div className="flex items-center gap-3">
                <span className="text-2xl">🌤️</span>
                <div>
                  <div className="font-bold">{result.weather.temperature}°C</div>
                  <div className="text-xs text-white/50 capitalize">{result.weather.description}</div>
                </div>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {/* OOTD & Justification */}
              <div className="md:col-span-2 space-y-6">
                <div className="glass-card p-6">
                  <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                    <span className="text-brand-400">👗</span> Outfit of the Day
                  </h3>
                  <ul className="space-y-3 mb-6">
                    {result.outfit.map((item, i) => (
                      <li key={i} className="flex items-start gap-3 p-3 bg-white/5 rounded-xl border border-white/5">
                        <span className="text-brand-400 font-bold mt-0.5">•</span>
                        <span className="text-sm leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>

                  <h3 className="text-sm font-bold mb-2 text-white/70">Why it works</h3>
                  <p className="text-sm text-white/50 leading-relaxed bg-surface-900 p-4 rounded-xl">
                    {result.justification}
                  </p>
                </div>
              </div>

              {/* Gap Analysis & Shop */}
              <div className="space-y-6">
                <div className="glass-card p-6 border-brand-500/30 shadow-brand relative overflow-hidden">
                  <div className="absolute -right-4 -top-4 text-6xl opacity-10">🛍️</div>
                  <h3 className="text-lg font-display font-bold mb-4 flex items-center gap-2">
                    <span className="text-brand-400">✨</span> Style Gap
                  </h3>
                  <p className="text-sm text-white/70 mb-6 leading-relaxed">
                    To elevate this look or build your seasonal capsule, you are missing:
                  </p>
                  <div className="p-3 bg-brand-500/20 border border-brand-500/30 rounded-xl text-brand-300 font-medium text-sm text-center mb-6">
                    {result.styleGap.item}
                  </div>
                  
                  <div className="space-y-2">
                    <p className="text-xs text-white/40 mb-2 uppercase tracking-wider font-bold">Shop the gap</p>
                    {Object.entries(result.styleGap.shopLinks).map(([store, url]) => (
                      <a key={store} href={url} target="_blank" rel="noopener noreferrer"
                         className="flex items-center justify-between p-3 rounded-xl bg-white/5 hover:bg-white/10 transition-colors border border-white/5 group">
                        <span className="text-sm capitalize font-medium">{store}</span>
                        <span className="text-xs text-white/30 group-hover:text-brand-400 transition-colors">Buy →</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
