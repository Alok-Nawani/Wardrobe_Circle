import 'dotenv/config';
import mongoose from 'mongoose';
import User from '../src/models/User.model.js';
import Listing from '../src/models/Listing.model.js';
import ClosetItem from '../src/models/ClosetItem.model.js';

const MATCHED_ITEMS = [
  { name: 'Ivory Organza Saree', category: 'ethnic', image: 'https://images.unsplash.com/photo-1583316174775-bd6dc0e9f298?w=600&h=800&fit=crop' },
  { name: 'Midnight Blue Blazer', category: 'formal', image: 'https://images.unsplash.com/photo-1594938298603-c8148c4b4e0a?w=600&h=800&fit=crop' },
  { name: 'Emerald Anarkali Set', category: 'ethnic', image: 'https://images.unsplash.com/photo-1609748340878-31b87d1a2534?w=600&h=800&fit=crop' },
  { name: 'Pearl White Sherwani', category: 'wedding', image: 'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?w=600&h=800&fit=crop' },
  { name: 'Floral Wrap Dress', category: 'western', image: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&h=800&fit=crop' },
  { name: 'Rust Crop Jacket', category: 'outerwear', image: 'https://images.unsplash.com/photo-1551488831-00ddcb6c6bd3?w=600&h=800&fit=crop' },
  { name: 'Mustard Co-ord Set', category: 'western', image: 'https://images.unsplash.com/photo-1569839333583-7375336cde6d?w=600&h=800&fit=crop' },
  { name: 'Black Smoking Jacket', category: 'designer', image: 'https://images.unsplash.com/photo-1592878904946-b3cd8ae243d0?w=600&h=800&fit=crop' },
  { name: 'Pastel Sharara Set', category: 'ethnic', image: 'https://images.unsplash.com/photo-1617627143750-d86bc21e42bb?w=600&h=800&fit=crop' },
  { name: 'Caramel Trench Coat', category: 'outerwear', image: 'https://images.unsplash.com/photo-1548624313-0396a6a3b2ed?w=600&h=800&fit=crop' },
  { name: 'Gold Lehenga Choli', category: 'wedding', image: 'https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=600&h=800&fit=crop' },
  { name: 'Beige Linen Suit', category: 'formal', image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&h=800&fit=crop' },
  { name: 'Pleated Midi Skirt', category: 'western', image: 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?w=600&h=800&fit=crop' },
  { name: 'High-Rise Slim Jeans', category: 'western', image: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&h=800&fit=crop' },
  { name: 'Chunky Knit Cardigan', category: 'outerwear', image: 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?w=600&h=800&fit=crop' },
];

const BRANDS = ['Zara', 'H&M', 'Fabindia', 'Mango', 'Biba', 'W', 'Global Desi', "Levi's", 'Van Heusen'];

// Mumbai bounding box
const MUMBAI_LAT_MIN = 18.9;
const MUMBAI_LAT_MAX = 19.2;
const MUMBAI_LNG_MIN = 72.8;
const MUMBAI_LNG_MAX = 73.0;

function getRandomLocation() {
  const lat = MUMBAI_LAT_MIN + Math.random() * (MUMBAI_LAT_MAX - MUMBAI_LAT_MIN);
  const lng = MUMBAI_LNG_MIN + Math.random() * (MUMBAI_LNG_MAX - MUMBAI_LNG_MIN);
  return { lat, lng };
}

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/wardrobe_circle');
    console.log('📦 Connected to MongoDB for seeding...');

    // 1. Clear existing data
    await User.deleteMany({});
    await Listing.deleteMany({});
    await ClosetItem.deleteMany({});
    console.log('🧹 Cleared existing database');

    // 2. Create main user (Alok)
    const alokLoc = getRandomLocation();
    const alok = await User.create({
      fullName: 'Alok Nawani',
      email: 'alok@example.com',
      passwordHash: 'password123', // Will be hashed by pre-save hook
      role: 'user',
      isVerified: true,
      bio: 'Principal MERN Architect & Fashion Enthusiast. Keeping my wardrobe minimal and circular.',
      location: {
        type: 'Point',
        coordinates: [alokLoc.lng, alokLoc.lat],
        city: 'Mumbai',
        displayArea: 'Bandra West'
      },
      rating: 4.9,
      reviewCount: 24,
      totalEarnings: 15400,
      avatar: {
        url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop', // Fallback for script if needed
        publicId: 'alok_avatar_seed'
      }
    });

    // 3. Create dummy neighbor users
    const neighborIds = [];
    for (let i = 1; i <= 5; i++) {
      const loc = getRandomLocation();
      const n = await User.create({
        fullName: `Neighbor User ${i}`,
        email: `neighbor${i}@example.com`,
        passwordHash: 'password123',
        isVerified: true,
        location: {
          type: 'Point',
          coordinates: [loc.lng, loc.lat],
          city: 'Mumbai',
          displayArea: `Mumbai Zone ${i}`
        },
        rating: 4.5 + Math.random() * 0.5,
        reviewCount: Math.floor(Math.random() * 15)
      });
      neighborIds.push(n._id);
    }
    console.log(`👤 Created ${neighborIds.length + 1} users (including Alok)`);

    // 4. Create Listings (assigned randomly to neighbors)
    const listings = [];
    for (let i = 0; i < 50; i++) {
      const item = MATCHED_ITEMS[i % MATCHED_ITEMS.length];
      const ownerId = neighborIds[i % neighborIds.length];
      const loc = getRandomLocation();
      const basePrice = 300 + Math.floor(Math.random() * 1500);

      const validCategoryMap = {
        'formal': 'suit',
        'wedding': 'ethnic',
        'designer': 'western',
        'outerwear': 'top',
        'ethnic': 'ethnic',
        'western': 'western'
      };
      const validCategory = validCategoryMap[item.category] || 'other';

      const listing = await Listing.create({
        owner: ownerId,
        title: item.name,
        description: `Stunning ${item.name} perfect for your next occasion. Excellent condition.`,
        category: validCategory,
        listingType: 'rent',
        condition: 'like_new',
        rentalPrice: { daily: basePrice, deposit: basePrice * 3 },
        images: [{ url: item.image, publicId: `img_${i}`, isPrimary: true }],
        location: {
          type: 'Point',
          coordinates: [loc.lng, loc.lat],
          city: 'Mumbai',
          displayArea: 'Mumbai Suburbs'
        },
        rating: 4.0 + Math.random(),
        reviewCount: Math.floor(Math.random() * 20),
        brand: BRANDS[i % BRANDS.length]
      });
      listings.push(listing);
    }
    console.log(`👗 Created ${listings.length} listings`);

    // 5. Create Digital Closet Items for Alok
    const closetItems = [];
    for (let i = 0; i < 8; i++) {
      const item = MATCHED_ITEMS[i % MATCHED_ITEMS.length];
      const validCategoryMap = {
        'formal': 'suit',
        'wedding': 'ethnic',
        'designer': 'western',
        'outerwear': 'top',
        'ethnic': 'ethnic',
        'western': 'western'
      };
      const validCategory = validCategoryMap[item.category] || 'other';

      const ci = await ClosetItem.create({
        owner: alok._id,
        name: item.name,
        category: validCategory,
        imageUrl: item.image,
        publicId: `closet_${i}`,
        brand: BRANDS[i % BRANDS.length]
      });
      closetItems.push(ci);
    }
    console.log(`👕 Added ${closetItems.length} items to Alok's digital closet`);

    console.log('✅ Seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
