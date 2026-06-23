import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const wishlistSchema = new Schema(
  {
    user:    { type: Schema.Types.ObjectId, ref: 'User',    required: true },
    listing: { type: Schema.Types.ObjectId, ref: 'Listing', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

// Prevents duplicate wishlist entries
wishlistSchema.index({ user: 1, listing: 1 }, { unique: true });
wishlistSchema.index({ listing: 1 });

const Wishlist = model('Wishlist', wishlistSchema);
export default Wishlist;
