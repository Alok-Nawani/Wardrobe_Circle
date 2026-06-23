import User from '../models/User.model.js';
import Listing from '../models/Listing.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).lean();
  return res.status(200).json(new ApiResponse(200, user, 'Profile fetched'));
});

export const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = ['fullName', 'bio', 'phone', 'university', 'size', 'location'];
  const updates = {};
  allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true }).lean();
  return res.status(200).json(new ApiResponse(200, user, 'Profile updated'));
});

export const uploadAvatar = asyncHandler(async (req, res) => {
  if (!req.file) throw new ApiError(400, 'Avatar image is required');
  const user = await User.findById(req.user._id);

  // Delete old avatar if exists
  if (user.avatar?.publicId) {
    await deleteFromCloudinary(user.avatar.publicId);
  }

  const result = await uploadToCloudinary(req.file.buffer, { folder: 'wardrobe_circle/avatars' });
  user.avatar = { url: result.secure_url, publicId: result.public_id };
  await user.save({ validateBeforeSave: false });

  return res.status(200).json(new ApiResponse(200, user.avatar, 'Avatar uploaded'));
});

export const getPublicProfile = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId)
    .select('fullName avatar bio university rating reviewCount totalEarnings createdAt')
    .lean();
  if (!user || !user.isActive) throw new ApiError(404, 'User not found');
  return res.status(200).json(new ApiResponse(200, user, 'Profile fetched'));
});

export const getUserListings = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12 } = req.query;
  const [listings, total] = await Promise.all([
    Listing.find({ owner: req.params.userId, status: 'active', isApproved: true })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean(),
    Listing.countDocuments({ owner: req.params.userId, status: 'active' }),
  ]);
  return res.status(200).json(new ApiResponse(200, listings, 'User listings', {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  }));
});

export const deactivateAccount = asyncHandler(async (req, res) => {
  await User.findByIdAndUpdate(req.user._id, { isActive: false });
  res.clearCookie('refreshToken');
  return res.status(200).json(new ApiResponse(200, null, 'Account deactivated'));
});
