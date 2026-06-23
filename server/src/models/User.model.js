import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const { Schema, model } = mongoose;

const userSchema = new Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email'],
    },
    passwordHash: { type: String, select: false },
    googleId: { type: String, select: false },

    avatar: {
      url: { type: String, default: '' },
      publicId: { type: String, default: '' },
    },

    bio: { type: String, maxlength: 300 },
    phone: { type: String },
    university: { type: String },

    size: {
      top:    { type: String, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', ''] },
      bottom: { type: String, enum: ['XS', 'S', 'M', 'L', 'XL', 'XXL', ''] },
      shoe:   { type: Number },
    },

    // GeoJSON point — enables $near queries
    location: {
      type: {
        type: String,
        enum: ['Point'],
        default: 'Point',
      },
      coordinates: { type: [Number], default: [0, 0] }, // [lng, lat]
      city:        { type: String },
      displayArea: { type: String },
    },

    stylePreferences: {
      colors:     [{ type: String }],
      aesthetics: [{ type: String }],
      brands:     [{ type: String }],
    },

    rating:        { type: Number, default: 0, min: 0, max: 5 },
    reviewCount:   { type: Number, default: 0 },
    totalEarnings: { type: Number, default: 0 },
    totalSpent:    { type: Number, default: 0 },

    role:       { type: String, enum: ['user', 'admin'], default: 'user' },
    isVerified: { type: Boolean, default: false },
    isActive:   { type: Boolean, default: true },

    emailVerifyToken:    { type: String, select: false },
    emailVerifyExpiry:   { type: Date,   select: false },
    passwordResetToken:  { type: String, select: false },
    passwordResetExpiry: { type: Date,   select: false },
    refreshTokens:       { type: [String], select: false, default: [] },

    stripeCustomerId: { type: String },
    stripeAccountId:  { type: String },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ── Indexes ────────────────────────────────────────────────
userSchema.index({ location: '2dsphere' });

// ── Hash password before save ──────────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('passwordHash')) return next();
  this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  next();
});

// ── Instance Methods ───────────────────────────────────────
userSchema.methods.comparePassword = function (plainText) {
  return bcrypt.compare(plainText, this.passwordHash);
};

userSchema.methods.generateEmailVerifyToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.emailVerifyToken = crypto.createHash('sha256').update(token).digest('hex');
  this.emailVerifyExpiry = Date.now() + 24 * 60 * 60 * 1000; // 24h
  return token; // return plain token for the email link
};

userSchema.methods.generatePasswordResetToken = function () {
  const token = crypto.randomBytes(32).toString('hex');
  this.passwordResetToken = crypto.createHash('sha256').update(token).digest('hex');
  this.passwordResetExpiry = Date.now() + 60 * 60 * 1000; // 1h
  return token;
};

const User = model('User', userSchema);
export default User;
