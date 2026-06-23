import { Link } from 'react-router-dom';

export default function ListingCard({ listing, distance = 0 }) {
  const imageUrl = listing.images?.[0]?.url || listing.imageUrl || 'https://via.placeholder.com/400x500';
  const price = listing.rentalPrice?.daily || listing.sellingPrice || 0;
  
  return (
    <Link to={`/listings/${listing._id}`} className="block relative w-full aspect-[3/4] rounded-2xl overflow-hidden group">
      
      {/* Background Image */}
      <img 
        src={imageUrl} 
        alt={listing.title || listing.name} 
        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=600&h=800&fit=crop'; }}
        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
      />

      {/* Top Badges */}
      <div className="absolute top-3 left-3 right-3 flex items-start justify-between z-10">
        <span className="bg-white/20 backdrop-blur-md text-white border border-white/20 px-3 py-1.5 rounded-full text-[10px] font-medium tracking-widest uppercase">
          {listing.category || 'Apparel'}
        </span>
        <span className="bg-black/30 backdrop-blur-md text-white border border-white/10 px-3 py-1.5 rounded-full text-[10px] font-medium flex items-center gap-1">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          {distance} km
        </span>
      </div>

      {/* Bottom Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

      {/* Bottom Content */}
      <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between z-10">
        <div>
          <p className="text-white/60 text-[10px] tracking-widest uppercase font-medium mb-1">
            {listing.brand || 'Designer'}
          </p>
          <h3 className="font-serif text-lg text-white mb-1 leading-tight">
            {listing.title || listing.name}
          </h3>
          <p className="text-white/50 text-xs">
            FROM <span className="text-white font-medium">₹{price}</span>/day
          </p>
        </div>

        {/* Rent Button */}
        <button className="bg-white text-black px-4 py-2 rounded-full text-sm font-semibold flex items-center gap-1 hover:bg-white/90 transition-colors pointer-events-auto">
          Rent 
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="7" y1="17" x2="17" y2="7"></line>
            <polyline points="7 7 17 7 17 17"></polyline>
          </svg>
        </button>
      </div>
    </Link>
  );
}
