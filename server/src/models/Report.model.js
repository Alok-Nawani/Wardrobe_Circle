import mongoose from 'mongoose';

const { Schema, model } = mongoose;

const reportSchema = new Schema(
  {
    reporter: { type: Schema.Types.ObjectId, ref: 'User', required: true },

    targetType: {
      type: String,
      required: true,
      enum: ['listing', 'user', 'review'],
    },
    targetId: {
      type: Schema.Types.ObjectId,
      required: true,
      refPath: 'targetType', // dynamic ref based on targetType (capitalized by Mongoose)
    },

    reason: {
      type: String,
      required: true,
      enum: ['spam', 'inappropriate', 'fake', 'fraud', 'harassment', 'other'],
    },
    description: { type: String, maxlength: 500 },
    evidence:    [String], // Cloudinary URLs

    status: {
      type: String,
      enum: ['open', 'under_review', 'resolved', 'dismissed'],
      default: 'open',
    },
    resolvedBy: { type: Schema.Types.ObjectId, ref: 'User' },
    resolution: { type: String },
  },
  { timestamps: true }
);

reportSchema.index({ status: 1, createdAt: -1 });
reportSchema.index({ targetId: 1, targetType: 1 });

const Report = model('Report', reportSchema);
export default Report;
