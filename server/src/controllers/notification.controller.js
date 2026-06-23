import Notification from '../models/Notification.model.js';
import ApiResponse from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getMyNotifications = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20 } = req.query;
  const filter = { recipient: req.user._id };
  const [notifications, total] = await Promise.all([
    Notification.find(filter)
      .populate('actor', 'fullName avatar')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean(),
    Notification.countDocuments(filter),
  ]);
  return res.status(200).json(new ApiResponse(200, notifications, 'Notifications fetched', {
    page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit),
  }));
});

export const getUnreadCount = asyncHandler(async (req, res) => {
  const count = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
  return res.status(200).json(new ApiResponse(200, { count }, 'Unread count'));
});

export const markAsRead = asyncHandler(async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.notificationId, recipient: req.user._id },
    { isRead: true, readAt: new Date() }
  );
  return res.status(200).json(new ApiResponse(200, null, 'Marked as read'));
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  return res.status(200).json(new ApiResponse(200, null, 'All notifications marked as read'));
});
