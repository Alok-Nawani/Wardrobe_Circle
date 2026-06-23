import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const reviewSchema = new Schema(
  {
    rental:   { type: Schema.Types.ObjectId, ref: 'Rental',  required: true },
    listing:  { type: Schema.Types.ObjectId, ref: 'Listing', required: true },
    reviewer: { type: Schema.Types.ObjectId, ref: 'User',    required: true },
    reviewee: { type: Schema.Types.ObjectId, ref: 'User',    required: true },

    rating: {
      type: Number,
      required: true,
      min: [1, 'Minimum rating is 1'],
      max: [5, 'Maximum rating is 5'],
    },

    dimensions: {
      accuracy:      { type: Number, min: 1, max: 5 },
      communication: { type: Number, min: 1, max: 5 },
      cleanliness:   { type: Number, min: 1, max: 5 },
      punctuality:   { type: Number, min: 1, max: 5 },
    },

    comment: {
      type: String,
      maxlength: [500, 'Review cannot exceed 500 characters'],
    },
    images: [String], // Cloudinary URLs

    isVisible: { type: Boolean, default: true },
    flaggedBy:  [{ type: Schema.Types.ObjectId, ref: 'User' }],
  },
  { timestamps: true }
);

// ── Prevent duplicate review per rental per reviewer ───────
reviewSchema.index({ rental: 1, reviewer: 1 }, { unique: true });
reviewSchema.index({ reviewee: 1 });
reviewSchema.index({ listing: 1 });

// ── After save: update user and listing ratings ────────────
reviewSchema.post('save', async function () {
  const Review = this.constructor;

  // Update reviewee's aggregate rating
  const [userAgg] = await Review.aggregate([
    { $match: { reviewee: this.reviewee, isVisible: true } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (userAgg) {
    await mongoose.model('User').findByIdAndUpdate(this.reviewee, {
      rating: Math.round(userAgg.avgRating * 10) / 10,
      reviewCount: userAgg.count,
    });
  }

  // Update listing's aggregate rating
  const [listingAgg] = await Review.aggregate([
    { $match: { listing: this.listing, isVisible: true } },
    { $group: { _id: null, avgRating: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  if (listingAgg) {
    await mongoose.model('Listing').findByIdAndUpdate(this.listing, {
      rating: Math.round(listingAgg.avgRating * 10) / 10,
      reviewCount: listingAgg.count,
    });
  }
});

const Review = model('Review', reviewSchema);
export default Review;
