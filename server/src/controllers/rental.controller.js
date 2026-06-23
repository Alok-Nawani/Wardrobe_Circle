import Rental from '../models/Rental.model.js';
import Listing from '../models/Listing.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import {
  checkAvailability,
  calculateRentalCost,
  blockListingDates,
  releaseListingDates,
} from '../services/rental.service.js';
import { createNotification } from '../services/notification.service.js';

// ── Request Rental ──────────────────────────────────────────
export const requestRental = asyncHandler(async (req, res) => {
  const { listingId, startDate, endDate, deliveryMethod, deliveryAddress } = req.body;

  const listing = await Listing.findById(listingId).populate('owner', 'fullName email');
  if (!listing) throw new ApiError(404, 'Listing not found');
  if (!listing.isApproved || listing.status !== 'active') {
    throw new ApiError(400, 'This listing is not available for rental');
  }
  if (listing.owner._id.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot rent your own listing');
  }
  if (!['rent', 'rent_or_sell'].includes(listing.listingType)) {
    throw new ApiError(400, 'This listing is not available for rent');
  }

  const isAvailable = checkAvailability(listing, startDate, endDate);
  if (!isAvailable) throw new ApiError(409, 'Selected dates are not available');

  const costs = calculateRentalCost(listing, startDate, endDate);

  const rental = await Rental.create({
    listing:  listingId,
    renter:   req.user._id,
    lender:   listing.owner._id,
    startDate, endDate,
    deliveryMethod,
    deliveryAddress,
    ...costs,
    timeline: [{ status: 'pending', changedBy: req.user._id, note: 'Request submitted' }],
  });

  await createNotification(
    listing.owner._id, req.user._id, 'rental_request',
    { rentalId: rental._id, listingId }, listing.title
  );

  return res.status(201).json(new ApiResponse(201, rental, 'Rental request submitted'));
});

// ── Get My Rentals (as renter) ──────────────────────────────
export const getMyRentals = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { renter: req.user._id };
  if (status) query.status = status;

  const total = await Rental.countDocuments(query);
  const rentals = await Rental.find(query)
    .populate('listing', 'title images rentalPrice')
    .populate('lender', 'fullName avatar rating')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean();

  return res.status(200).json(
    new ApiResponse(200, rentals, 'Rentals fetched', {
      page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
    })
  );
});

// ── Get My Lendings (as lender) ─────────────────────────────
export const getMyLendings = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { lender: req.user._id };
  if (status) query.status = status;

  const total = await Rental.countDocuments(query);
  const rentals = await Rental.find(query)
    .populate('listing', 'title images rentalPrice')
    .populate('renter', 'fullName avatar rating')
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit))
    .lean();

  return res.status(200).json(
    new ApiResponse(200, rentals, 'Lendings fetched', {
      page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
    })
  );
});

// ── Get Rental Detail ───────────────────────────────────────
export const getRentalById = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId)
    .populate('listing', 'title images rentalPrice category')
    .populate('renter', 'fullName avatar rating phone')
    .populate('lender', 'fullName avatar rating phone')
    .lean();

  if (!rental) throw new ApiError(404, 'Rental not found');

  const isParty = [rental.renter._id.toString(), rental.lender._id.toString()]
    .includes(req.user._id.toString());
  if (!isParty && req.user.role !== 'admin') {
    throw new ApiError(403, 'Not authorized to view this rental');
  }

  return res.status(200).json(new ApiResponse(200, rental, 'Rental fetched'));
});

// ── Approve ─────────────────────────────────────────────────
export const approveRental = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId).populate('listing');
  if (!rental) throw new ApiError(404, 'Rental not found');
  if (rental.lender.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not authorized');
  if (rental.status !== 'pending') throw new ApiError(400, `Cannot approve a rental with status: ${rental.status}`);

  rental.status = 'approved';
  rental.timeline.push({ status: 'approved', changedBy: req.user._id });
  await rental.save();

  await blockListingDates(rental.listing._id, rental.startDate, rental.endDate, rental._id);
  await createNotification(rental.renter, req.user._id, 'rental_approved', { rentalId: rental._id }, rental.listing.title);

  return res.status(200).json(new ApiResponse(200, rental, 'Rental approved'));
});

// ── Reject ──────────────────────────────────────────────────
export const rejectRental = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId).populate('listing');
  if (!rental) throw new ApiError(404, 'Rental not found');
  if (rental.lender.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not authorized');
  if (rental.status !== 'pending') throw new ApiError(400, `Cannot reject a rental with status: ${rental.status}`);

  rental.status = 'rejected';
  rental.timeline.push({ status: 'rejected', changedBy: req.user._id, note: req.body.reason });
  await rental.save();

  await createNotification(rental.renter, req.user._id, 'rental_rejected', { rentalId: rental._id }, rental.listing.title);

  return res.status(200).json(new ApiResponse(200, rental, 'Rental rejected'));
});

// ── Activate (handoff confirmed) ─────────────────────────────
export const activateRental = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId).populate('listing');
  if (!rental) throw new ApiError(404, 'Rental not found');
  if (rental.lender.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not authorized');
  if (rental.status !== 'approved') throw new ApiError(400, `Cannot activate from status: ${rental.status}`);

  rental.status = 'active';
  rental.timeline.push({ status: 'active', changedBy: req.user._id, note: 'Item handed off to renter' });
  await rental.save();

  await Listing.findByIdAndUpdate(rental.listing._id, { status: 'rented' });
  await createNotification(rental.renter, req.user._id, 'rental_active', { rentalId: rental._id }, rental.listing.title);

  return res.status(200).json(new ApiResponse(200, rental, 'Rental activated'));
});

// ── Complete (item returned) ─────────────────────────────────
export const completeRental = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId).populate('listing');
  if (!rental) throw new ApiError(404, 'Rental not found');
  if (rental.lender.toString() !== req.user._id.toString()) throw new ApiError(403, 'Not authorized');
  if (rental.status !== 'active') throw new ApiError(400, `Cannot complete from status: ${rental.status}`);

  rental.status = 'completed';
  rental.timeline.push({ status: 'completed', changedBy: req.user._id, note: 'Item returned by renter' });
  await rental.save();

  // Restore listing availability
  await releaseListingDates(rental.listing._id, rental._id);
  await Listing.findByIdAndUpdate(rental.listing._id, { status: 'active' });

  await Promise.all([
    createNotification(rental.renter, req.user._id, 'rental_completed', { rentalId: rental._id }, rental.listing.title),
    createNotification(rental.lender, req.user._id, 'rental_completed', { rentalId: rental._id }, rental.listing.title),
  ]);

  return res.status(200).json(new ApiResponse(200, rental, 'Rental completed'));
});

// ── Cancel ──────────────────────────────────────────────────
export const cancelRental = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId).populate('listing');
  if (!rental) throw new ApiError(404, 'Rental not found');

  const isRenter = rental.renter.toString() === req.user._id.toString();
  const isLender = rental.lender.toString() === req.user._id.toString();
  if (!isRenter && !isLender) throw new ApiError(403, 'Not authorized');

  const cancellableStatuses = ['pending', 'approved'];
  if (!cancellableStatuses.includes(rental.status)) {
    throw new ApiError(400, `Cannot cancel from status: ${rental.status}`);
  }

  rental.status = 'cancelled';
  rental.cancellationNote = req.body.reason;
  rental.timeline.push({ status: 'cancelled', changedBy: req.user._id, note: req.body.reason });
  await rental.save();

  if (rental.status === 'approved') {
    await releaseListingDates(rental.listing._id, rental._id);
  }

  const notifyId = isRenter ? rental.lender : rental.renter;
  await createNotification(notifyId, req.user._id, 'rental_cancelled', { rentalId: rental._id }, rental.listing.title);

  return res.status(200).json(new ApiResponse(200, rental, 'Rental cancelled'));
});

// ── Dispute ──────────────────────────────────────────────────
export const disputeRental = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId);
  if (!rental) throw new ApiError(404, 'Rental not found');

  const isParty = [rental.renter.toString(), rental.lender.toString()].includes(req.user._id.toString());
  if (!isParty) throw new ApiError(403, 'Not authorized');
  if (rental.status !== 'active') throw new ApiError(400, 'Can only dispute active rentals');

  rental.status = 'disputed';
  rental.disputeReason = req.body.reason;
  rental.timeline.push({ status: 'disputed', changedBy: req.user._id, note: req.body.reason });
  await rental.save();

  return res.status(200).json(new ApiResponse(200, rental, 'Dispute raised. Admin will review.'));
});
