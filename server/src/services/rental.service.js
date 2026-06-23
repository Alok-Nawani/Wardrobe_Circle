import Rental from '../models/Rental.model.js';
import Listing from '../models/Listing.model.js';
import ApiError from '../utils/ApiError.js';

const PLATFORM_FEE_RATE = 0.10; // 10%

/**
 * Check if a listing has any date-range overlap with requested dates.
 * @returns {boolean} true if dates are AVAILABLE
 */
export const checkAvailability = (listing, startDate, endDate) => {
  const start = new Date(startDate);
  const end   = new Date(endDate);

  for (const booked of listing.availability.bookedDates) {
    const bookedStart = new Date(booked.start);
    const bookedEnd   = new Date(booked.end);
    // Overlap condition: not (end before bookedStart OR start after bookedEnd)
    if (!(end < bookedStart || start > bookedEnd)) return false;
  }

  // Check blackout dates
  for (const blackout of listing.availability.blackoutDates) {
    const d = new Date(blackout);
    if (d >= start && d <= end) return false;
  }

  return true;
};

/**
 * Calculate rental financials.
 */
export const calculateRentalCost = (listing, startDate, endDate) => {
  const start = new Date(startDate);
  const end   = new Date(endDate);
  const msPerDay = 1000 * 60 * 60 * 24;
  const totalDays = Math.ceil((end - start) / msPerDay);

  if (totalDays < 1) throw new ApiError(400, 'Rental must be at least 1 day');

  const pricePerDay = listing.rentalPrice.daily;
  const deposit     = listing.rentalPrice.deposit ?? 0;
  const subtotal    = pricePerDay * totalDays;
  const platformFee = Math.round(subtotal * PLATFORM_FEE_RATE);
  const totalAmount = subtotal + deposit + platformFee;

  return { totalDays, pricePerDay, subtotal, deposit, platformFee, totalAmount };
};

/**
 * Block dates on a listing after rental approval.
 */
export const blockListingDates = async (listingId, startDate, endDate, rentalId) => {
  await Listing.findByIdAndUpdate(listingId, {
    $push: {
      'availability.bookedDates': { start: startDate, end: endDate, rentalId },
    },
  });
};

/**
 * Release blocked dates when rental is cancelled or rejected.
 */
export const releaseListingDates = async (listingId, rentalId) => {
  await Listing.findByIdAndUpdate(listingId, {
    $pull: { 'availability.bookedDates': { rentalId } },
  });
};

/**
 * Auto-expire pending rentals older than 48 hours.
 * Called by a cron job.
 */
export const autoExpirePendingRentals = async () => {
  const cutoff = new Date(Date.now() - 48 * 60 * 60 * 1000);
  const expired = await Rental.find({ status: 'pending', createdAt: { $lt: cutoff } });

  for (const rental of expired) {
    rental.status = 'rejected';
    rental.timeline.push({
      status:    'rejected',
      changedBy: null,
      note:      'Auto-rejected: lender did not respond within 48 hours',
    });
    await rental.save();
    await releaseListingDates(rental.listing, rental._id);
  }

  return expired.length;
};
