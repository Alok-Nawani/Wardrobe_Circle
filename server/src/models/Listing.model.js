import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const listingSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [80, 'Title cannot exceed 80 characters'],
    },
    description: {
      type: String,
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['dress', 'suit', 'top', 'bottom', 'shoes', 'accessories', 'ethnic', 'western', 'other'],
    },
    occasion: [{ type: String, enum: ['party', 'formal', 'casual', 'wedding', 'festival', 'everyday'] }],
    brand:     { type: String, trim: true },
    size:      { type: String, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'] },
    condition: { type: String, enum: ['like_new', 'good', 'fair'], required: true },
    color:     [String],
    tags:      [String],

    listingType: {
      type: String,
      enum: ['rent', 'sell', 'exchange', 'rent_or_sell'],
      required: true,
    },

    rentalPrice: {
      daily:   { type: Number, min: 0 },
      weekly:  { type: Number, min: 0 },
      deposit: { type: Number, min: 0, default: 0 },
    },
    sellingPrice: { type: Number, min: 0 },
    currency:     { type: String, default: 'INR' },

    images: [
      {
        url:       { type: String, required: true },
        publicId:  { type: String, required: true },
        isPrimary: { type: Boolean, default: false },
      },
    ],

    availability: {
      isAvailable: { type: Boolean, default: true },
      bookedDates: [
        {
          start:    Date,
          end:      Date,
          rentalId: { type: Schema.Types.ObjectId, ref: 'Rental' },
        },
      ],
      blackoutDates: [Date],
    },

    // GeoJSON 2dsphere index for nearby queries
    location: {
      type:        { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
      city:        String,
      displayArea: String,
    },

    wishlistCount: { type: Number, default: 0 },
    viewCount:     { type: Number, default: 0 },
    rating:        { type: Number, default: 0, min: 0, max: 5 },
    reviewCount:   { type: Number, default: 0 },

    status: {
      type: String,
      enum: ['active', 'inactive', 'rented', 'sold', 'under_review'],
      default: 'active',
      index: true,
    },
    isApproved: { type: Boolean, default: true },
  },
  { timestamps: true }
);

// ── Indexes ────────────────────────────────────────────────
listingSchema.index({ location: '2dsphere' });
listingSchema.index({ title: 'text', description: 'text', tags: 'text' });
listingSchema.index({ category: 1, status: 1 });
listingSchema.index({ 'rentalPrice.daily': 1 });
listingSchema.index({ createdAt: -1 });

// ── Virtual: primary image URL ─────────────────────────────
listingSchema.virtual('primaryImage').get(function () {
  const primary = this.images.find((img) => img.isPrimary);
  return primary?.url || this.images[0]?.url || '';
});

const Listing = model('Listing', listingSchema);
export default Listing;
