import Message from '../models/Message.model.js';
import Rental from '../models/Rental.model.js';
import ApiError from '../utils/ApiError.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getConversations = asyncHandler(async (req, res) => {
  // Get the latest message per rental for the current user's chat list
  const conversations = await Message.aggregate([
    {
      $match: {
        $or: [{ sender: req.user._id }, { receiver: req.user._id }],
        deletedFor: { $ne: req.user._id },
      },
    },
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$rental', lastMessage: { $first: '$$ROOT' } } },
    {
      $lookup: {
        from: 'rentals', localField: '_id', foreignField: '_id', as: 'rental',
        pipeline: [{ $lookup: { from: 'listings', localField: 'listing', foreignField: '_id', as: 'listing' } },
                   { $unwind: '$listing' }],
      },
    },
    { $unwind: '$rental' },
    {
      $lookup: {
        from: 'messages',
        let: { rentalId: '$_id', userId: req.user._id },
        pipeline: [
          { $match: { $expr: { $and: [{ $eq: ['$rental', '$$rentalId'] }, { $eq: ['$receiver', '$$userId'] }, { $eq: ['$isRead', false] }] } } },
          { $count: 'count' },
        ],
        as: 'unreadInfo',
      },
    },
    { $addFields: { unreadCount: { $ifNull: [{ $arrayElemAt: ['$unreadInfo.count', 0] }, 0] } } },
    { $project: { unreadInfo: 0 } },
  ]);
  return res.status(200).json(new ApiResponse(200, conversations, 'Conversations fetched'));
});

export const getRentalMessages = asyncHandler(async (req, res) => {
  const rental = await Rental.findById(req.params.rentalId);
  if (!rental) throw new ApiError(404, 'Rental not found');

  const isParty = [rental.renter.toString(), rental.lender.toString()].includes(req.user._id.toString());
  if (!isParty) throw new ApiError(403, 'Not authorized');

  const { page = 1, limit = 50 } = req.query;
  const filter = { rental: req.params.rentalId, deletedFor: { $ne: req.user._id } };

  const [messages, total] = await Promise.all([
    Message.find(filter)
      .populate('sender', 'fullName avatar')
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean(),
    Message.countDocuments(filter),
  ]);

  // Mark received messages as read
  await Message.updateMany(
    { rental: req.params.rentalId, receiver: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );

  return res.status(200).json(new ApiResponse(200, messages, 'Messages fetched', {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  }));
});
