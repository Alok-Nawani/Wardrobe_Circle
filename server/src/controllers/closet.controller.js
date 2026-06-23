import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import ClosetItem from '../models/ClosetItem.model.js';
import { uploadToCloudinary } from '../config/cloudinary.js';

// ── Get My Closet Items ────────────────────────────────────────
export const getMyCloset = asyncHandler(async (req, res) => {
  const closet = await ClosetItem.find({ owner: req.user._id }).sort({ createdAt: -1 });
  return res.status(200).json(new ApiResponse(200, closet, 'Closet fetched successfully'));
});

// ── Add to Closet ─────────────────────────────────────────────
export const addClosetItem = asyncHandler(async (req, res) => {
  const { name, category, occasion, color, brand, size, weatherSuitability } = req.body;

  if (!req.file) throw new ApiError(400, 'Image is required for a closet item');

  // Upload image
  const uploadResult = await uploadToCloudinary(req.file.buffer, { folder: `wardrobe_circle/closet` });

  const newItem = await ClosetItem.create({
    owner: req.user._id,
    name,
    category,
    occasion: occasion ? JSON.parse(occasion) : [],
    color: color ? JSON.parse(color) : [],
    brand,
    size,
    imageUrl: uploadResult.secure_url,
    publicId: uploadResult.public_id,
    weatherSuitability: weatherSuitability ? JSON.parse(weatherSuitability) : ['all-season'],
  });

  return res.status(201).json(new ApiResponse(201, newItem, 'Item added to digital closet'));
});

// ── Remove from Closet ─────────────────────────────────────────
export const removeClosetItem = asyncHandler(async (req, res) => {
  const item = await ClosetItem.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!item) throw new ApiError(404, 'Closet item not found');
  
  return res.status(200).json(new ApiResponse(200, null, 'Item removed from closet'));
});
