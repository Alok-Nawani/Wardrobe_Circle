import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const messageSchema = new Schema(
  {
    rental:   { type: Schema.Types.ObjectId, ref: 'Rental', required: true, index: true },
    sender:   { type: Schema.Types.ObjectId, ref: 'User',   required: true },
    receiver: { type: Schema.Types.ObjectId, ref: 'User',   required: true },

    content:  { type: String, maxlength: 2000 },
    type:     { type: String, enum: ['text', 'image', 'system'], default: 'text' },
    imageUrl: { type: String }, // Cloudinary URL for image messages

    isRead:    { type: Boolean, default: false, index: true },
    readAt:    { type: Date },
    deletedFor: [{ type: Schema.Types.ObjectId, ref: 'User' }], // soft-delete per user
  },
  {
    timestamps: { createdAt: true, updatedAt: false }, // messages are immutable
  }
);

messageSchema.index({ rental: 1, createdAt: 1 });
messageSchema.index({ sender: 1, receiver: 1 });

const Message = model('Message', messageSchema);
export default Message;
