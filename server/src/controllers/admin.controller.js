import User from '../models/User.model.js';
import Listing from '../models/Listing.model.js';
import Rental from '../models/Rental.model.js';
import Report from '../models/Report.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

// ── Dashboard Stats ──────────────────────────────────────────
export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalUsers, totalListings, activeListings,
    rentalsByStatus, revenueAgg, recentReports,
  ] = await Promise.all([
    User.countDocuments({ role: 'user' }),
    Listing.countDocuments(),
    Listing.countDocuments({ status: 'active' }),
    Rental.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Rental.aggregate([
      { $match: { status: 'completed' } },
      { $group: { _id: null, totalRevenue: { $sum: '$platformFee' }, totalRentals: { $sum: 1 } } },
    ]),
    Report.countDocuments({ status: 'open' }),
  ]);

  const rentalStats = rentalsByStatus.reduce((acc, r) => {
    acc[r._id] = r.count;
    return acc;
  }, {});

  return res.status(200).json(new ApiResponse(200, {
    totalUsers,
    totalListings,
    activeListings,
    rentals: rentalStats,
    revenue:        revenueAgg[0]?.totalRevenue || 0,
    completedRentals: revenueAgg[0]?.totalRentals || 0,
    openReports:    recentReports,
  }, 'Dashboard stats'));
});

// ── List Users ───────────────────────────────────────────────
export const adminGetUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, search, role, isActive } = req.query;
  const filter = {};
  if (search) filter.$or = [{ fullName: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
  if (role)     filter.role     = role;
  if (isActive !== undefined) filter.isActive = isActive === 'true';

  const [users, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(Number(limit)).lean(),
    User.countDocuments(filter),
  ]);

  return res.status(200).json(new ApiResponse(200, users, 'Users fetched', {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  }));
});

// ── Ban / Unban User ─────────────────────────────────────────
export const banUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.userId);
  if (!user) throw new ApiError(404, 'User not found');
  user.isActive = !user.isActive;
  await user.save({ validateBeforeSave: false });
  return res.status(200).json(
    new ApiResponse(200, { isActive: user.isActive }, `User ${user.isActive ? 'unbanned' : 'banned'}`)
  );
});

// ── List Reports ─────────────────────────────────────────────
export const adminGetReports = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, status } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .populate('reporter', 'fullName email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean(),
    Report.countDocuments(filter),
  ]);

  return res.status(200).json(new ApiResponse(200, reports, 'Reports fetched', {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  }));
});

// ── Resolve Report ───────────────────────────────────────────
export const resolveReport = asyncHandler(async (req, res) => {
  const report = await Report.findById(req.params.reportId);
  if (!report) throw new ApiError(404, 'Report not found');

  report.status     = req.body.status || 'resolved';
  report.resolution = req.body.resolution;
  report.resolvedBy = req.user._id;
  await report.save();

  return res.status(200).json(new ApiResponse(200, report, 'Report resolved'));
});

// ── Approve/Reject Listing ───────────────────────────────────
export const adminToggleListingApproval = asyncHandler(async (req, res) => {
  const listing = await Listing.findById(req.params.listingId);
  if (!listing) throw new ApiError(404, 'Listing not found');
  listing.isApproved = req.body.isApproved;
  if (!listing.isApproved) listing.status = 'under_review';
  await listing.save();
  return res.status(200).json(new ApiResponse(200, listing, 'Listing approval updated'));
});

// ── Resolve Dispute ──────────────────────────────────────────
export const resolveDispute = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId);
  if (!rental) throw new ApiError(404, 'Rental not found');
  if (rental.status !== 'disputed') throw new ApiError(400, 'Rental is not in disputed state');

  rental.status = req.body.resolution === 'complete' ? 'completed' : 'cancelled';
  rental.disputeResolvedBy = req.user._id;
  rental.timeline.push({ status: rental.status, changedBy: req.user._id, note: req.body.notes });
  await rental.save();

  return res.status(200).json(new ApiResponse(200, rental, 'Dispute resolved'));
});
