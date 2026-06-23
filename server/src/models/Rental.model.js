import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const timelineEntrySchema = new Schema(
  {
    status:    { type: String, required: true },
    changedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    note:      { type: String },
  },
  { timestamps: { createdAt: 'timestamp', updatedAt: false } }
);

const rentalSchema = new Schema(
  {
    listing: { type: Schema.Types.ObjectId, ref: 'Listing', required: true, index: true },
    renter:  { type: Schema.Types.ObjectId, ref: 'User',    required: true, index: true },
    lender:  { type: Schema.Types.ObjectId, ref: 'User',    required: true, index: true },

    startDate:  { type: Date, required: true },
    endDate:    { type: Date, required: true },
    totalDays:  { type: Number, required: true, min: 1 },

    pricePerDay:  { type: Number, required: true },
    subtotal:     { type: Number, required: true },
    deposit:      { type: Number, default: 0 },
    platformFee:  { type: Number, required: true },
    totalAmount:  { type: Number, required: true },

    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected', 'active', 'completed', 'cancelled', 'disputed'],
      default: 'pending',
      index: true,
    },

    timeline: [timelineEntrySchema],

    payment: {
      stripePaymentIntentId: String,
      stripeChargeId:        String,
      depositRefunded:       { type: Boolean, default: false },
      paidAt:                Date,
      refundedAt:            Date,
      refundAmount:          Number,
    },

    deliveryMethod:  { type: String, enum: ['pickup', 'delivery'], default: 'pickup' },
    pickupAddress:   String,
    deliveryAddress: String,

    renterReviewId:    { type: Schema.Types.ObjectId, ref: 'Review' },
    lenderReviewId:    { type: Schema.Types.ObjectId, ref: 'Review' },
    disputeReason:     String,
    disputeResolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    cancellationNote:  String,
  },
  { timestamps: true }
);

// ── Compound Indexes ───────────────────────────────────────
rentalSchema.index({ renter: 1, status: 1 });
rentalSchema.index({ lender: 1, status: 1 });
rentalSchema.index({ startDate: 1, endDate: 1 });

// ── Virtual: can renter review? ────────────────────────────
rentalSchema.virtual('renterCanReview').get(function () {
  return this.status === 'completed' && !this.renterReviewId;
});

rentalSchema.virtual('lenderCanReview').get(function () {
  return this.status === 'completed' && !this.lenderReviewId;
});

const Rental = model('Rental', rentalSchema);
export default Rental;
