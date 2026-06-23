import { Link } from 'react-router-dom';
import heroImage from '../assets/hero_image.png';

export default function HomePage() {
  return (
    <div className="min-h-[calc(100vh-160px)] flex flex-col justify-center max-w-7xl mx-auto px-6 pt-12 pb-24">
      
      {/* 2-Column Hero */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-20 flex-1">
        
        {/* Left Side: Text */}
        <div className="flex-1 max-w-2xl">
          {/* Small top label */}
          <div className="text-[#A88D60] text-[10px] tracking-[0.2em] uppercase font-bold mb-8">
            Hyper-local • AI-Styled • Circular
          </div>

          {/* Main Heading */}
          <h1 className="font-serif text-6xl md:text-8xl leading-[1.1] mb-8 text-white">
            Rent the look.<br />
            <span className="italic text-white/90">From your neighborhood.</span>
          </h1>

          {/* Subtext */}
          <p className="text-white/60 text-base md:text-lg max-w-xl leading-relaxed mb-12">
            A peer-to-peer fashion circle within 10km of you. Catalog your closet, 
            lend the pieces you barely wear, and let an AI stylist build outfits from 
            what you (and your neighbors) already own.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <Link to="/register" className="w-full sm:w-auto bg-white text-black px-8 py-4 rounded-full font-medium text-sm flex items-center justify-center gap-2 hover:bg-white/90 transition-all">
              Start your circle 
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="12 5 19 12 12 19"></polyline>
              </svg>
            </Link>
            <Link to="/listings" className="w-full sm:w-auto bg-transparent border border-white/20 text-white px-8 py-4 rounded-full font-medium text-sm flex items-center justify-center hover:bg-white/5 transition-all">
              Browse nearby
            </Link>
          </div>
        </div>

        {/* Right Side: AI Generated Image */}
        <div className="flex-1 w-full flex justify-center md:justify-end relative">
          {/* Decorative Glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] bg-[#C2A578]/15 blur-[120px] rounded-full pointer-events-none" />
          
          <img 
            src={heroImage} 
            alt="Digital Wardrobe AI Concept" 
            className="w-full max-w-md md:max-w-lg lg:max-w-xl object-contain relative z-10 mix-blend-screen"
            style={{ filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.8))' }}
          />
        </div>

      </div>

      {/* Feature Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-auto">
        
        {/* Card 1 */}
        <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
          <div className="text-[#C2A578] mb-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
              <circle cx="12" cy="10" r="3"></circle>
            </svg>
          </div>
          <div>
            <h3 className="font-serif text-2xl">10km</h3>
            <p className="text-white/40 text-xs">Radius circle</p>
          </div>
        </div>

        {/* Card 2 */}
        <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
          <div className="text-[#C2A578] mb-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.38 3.46L16 2a4 4 0 01-8 0L3.62 3.46a2 2 0 00-1.34 2.23l.58 3.47a1 1 0 00.99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 002-2V10h2.15a1 1 0 00.99-.84l.58-3.47a2 2 0 00-1.34-2.23z"></path>
            </svg>
          </div>
          <div>
            <h3 className="font-serif text-2xl">Closet</h3>
            <p className="text-white/40 text-xs">Digital twin</p>
          </div>
        </div>

        {/* Card 3 */}
        <div className="bg-[#111111] border border-white/5 p-6 rounded-2xl flex flex-col justify-between h-32 hover:border-white/10 transition-colors">
          <div className="text-[#C2A578] mb-2">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2v4M12 18v4M4.93 4.93l2.83 2.83M16.24 16.24l2.83 2.83M2 12h4M18 12h4M4.93 19.07l2.83-2.83M16.24 7.76l2.83-2.83"></path>
            </svg>
          </div>
          <div>
            <h3 className="font-serif text-2xl">AI</h3>
            <p className="text-white/40 text-xs">Style assist</p>
          </div>
        </div>

      </div>
    </div>
  );
}
