import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const closetItemSchema = new Schema(
  {
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, 'Item name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: ['dress', 'suit', 'top', 'bottom', 'shoes', 'accessories', 'ethnic', 'western', 'other'],
    },
    occasion: [{ type: String, enum: ['party', 'formal', 'casual', 'wedding', 'festival', 'everyday'] }],
    color:    [{ type: String }],
    brand:    { type: String, trim: true },
    size:     { type: String },

    imageUrl: { type: String, required: true },
    publicId: { type: String, required: true },

    weatherSuitability: [{ 
      type: String, 
      enum: ['summer', 'winter', 'monsoon', 'spring', 'all-season'] 
    }],
    
    // Allows easy lookup if this digital twin is currently listed on the public platform
    linkedListing: { type: Schema.Types.ObjectId, ref: 'Listing' },
  },
  { timestamps: true }
);

closetItemSchema.index({ owner: 1, category: 1 });

const ClosetItem = model('ClosetItem', closetItemSchema);
export default ClosetItem;
