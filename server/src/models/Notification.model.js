import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const notificationSchema = new Schema(
  {
    recipient: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    actor:     { type: Schema.Types.ObjectId, ref: 'User' },

    type: {
      type: String,
      required: true,
      enum: [
        'rental_request',
        'rental_approved',
        'rental_rejected',
        'rental_active',
        'rental_completed',
        'rental_cancelled',
        'new_message',
        'new_review',
        'wishlist_available',
        'admin_action',
      ],
    },

    title: { type: String, required: true },
    body:  { type: String, required: true },

    data: {
      rentalId:  { type: Schema.Types.ObjectId, ref: 'Rental' },
      listingId: { type: Schema.Types.ObjectId, ref: 'Listing' },
      reviewId:  { type: Schema.Types.ObjectId, ref: 'Review' },
    },

    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

const Notification = model('Notification', notificationSchema);
export default Notification;
