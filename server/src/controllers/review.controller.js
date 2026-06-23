import Review from '../models/Review.model.js';
import Rental from '../models/Rental.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../services/notification.service.js';

export const createReview = asyncHandler(async (req, res) => {
  const { rentalId, rating, dimensions, comment } = req.body;

  const rental = await Rental.findById(rentalId).populate('listing', 'title');
  if (!rental) throw new ApiError(404, 'Rental not found');
  if (rental.status !== 'completed') throw new ApiError(400, 'Can only review completed rentals');

  const isRenter = rental.renter.toString() === req.user._id.toString();
  const isLender = rental.lender.toString() === req.user._id.toString();
  if (!isRenter && !isLender) throw new ApiError(403, 'Not a party to this rental');

  const reviewee = isRenter ? rental.lender : rental.renter;
  const reviewField = isRenter ? 'renterReviewId' : 'lenderReviewId';
  if (rental[reviewField]) throw new ApiError(409, 'You have already reviewed this rental');

  const review = await Review.create({
    rental: rentalId, listing: rental.listing._id,
    reviewer: req.user._id, reviewee, rating, dimensions, comment,
  });

  // Link review to rental
  await Rental.findByIdAndUpdate(rentalId, { [reviewField]: review._id });
  await createNotification(reviewee, req.user._id, 'new_review', { reviewId: review._id, rentalId });

  return res.status(201).json(new ApiResponse(201, review, 'Review submitted'));
});

export const getListingReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const filter = { listing: req.params.listingId, isVisible: true };
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('reviewer', 'fullName avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean(),
    Review.countDocuments(filter),
  ]);
  return res.status(200).json(new ApiResponse(200, reviews, 'Reviews fetched', {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  }));
});

export const getUserReviews = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const filter = { reviewee: req.params.userId, isVisible: true };
  const [reviews, total] = await Promise.all([
    Review.find(filter)
      .populate('reviewer', 'fullName avatar')
      .populate('listing', 'title')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean(),
    Review.countDocuments(filter),
  ]);
  return res.status(200).json(new ApiResponse(200, reviews, 'Reviews fetched', {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  }));
});
