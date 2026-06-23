import Wishlist from '../models/Wishlist.model.js';
import Listing from '../models/Listing.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const items = await Wishlist.find({ user: req.user._id })
    .populate({ path: 'listing', populate: { path: 'owner', select: 'fullName avatar rating' } })
    .sort({ createdAt: -1 })
    .lean();
  return res.status(200).json(new ApiResponse(200, items, 'Wishlist fetched'));
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.listingId);
  if (!listing) throw new ApiError(404, 'Listing not found');

  const existing = await Wishlist.findOne({ user: req.user._id, listing: req.params.listingId });

  if (existing) {
    await existing.deleteOne();
    await Listing.findByIdAndUpdate(req.params.listingId, { $inc: { wishlistCount: -1 } });
    return res.status(200).json(new ApiResponse(200, { saved: false }, 'Removed from wishlist'));
  }

  await Wishlist.create({ user: req.user._id, listing: req.params.listingId });
  await Listing.findByIdAndUpdate(req.params.listingId, { $inc: { wishlistCount: 1 } });
  return res.status(201).json(new ApiResponse(201, { saved: true }, 'Added to wishlist'));
});
