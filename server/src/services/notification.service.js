import Notification from '../models/Notification.model.js';
import { getIO } from '../config/socket.js';
import logger from '../utils/logger.js';

/**
 * Create a notification and push it in real-time via Socket.io.
 *
 * @param {string|ObjectId} recipientId
 * @param {string|ObjectId} actorId
 * @param {string}          type         - Notification type enum value
 * @param {Object}          data         - { rentalId, listingId, reviewId }
 */
const NOTIFICATION_TEMPLATES = {
  rental_request:   (listing)  => ({ title: 'New Rental Request',   body: `Someone wants to rent your "${listing}"` }),
  rental_approved:  (listing)  => ({ title: 'Request Approved 🎉',  body: `Your rental for "${listing}" was approved` }),
  rental_rejected:  (listing)  => ({ title: 'Request Declined',     body: `Your rental request for "${listing}" was declined` }),
  rental_active:    (listing)  => ({ title: 'Rental is Active',     body: `Your rental of "${listing}" is now active` }),
  rental_completed: (listing)  => ({ title: 'Rental Completed ✅',  body: `Your rental for "${listing}" is complete. Leave a review!` }),
  rental_cancelled: (listing)  => ({ title: 'Rental Cancelled',     body: `A rental for "${listing}" has been cancelled` }),
  new_message:      ()         => ({ title: 'New Message 💬',       body: 'You have a new message' }),
  new_review:       ()         => ({ title: 'New Review ⭐',        body: 'Someone left you a review' }),
  wishlist_available:  (l)     => ({ title: 'Wishlist Item Available', body: `"${l}" is now available for rent` }),
  admin_action:     (reason)   => ({ title: 'Account Notice',       body: reason }),
};

export const createNotification = async (recipientId, actorId, type, data = {}, listingTitle = '') => {
  try {
    const template = NOTIFICATION_TEMPLATES[type]?.(listingTitle) ?? { title: 'Notification', body: '' };

    const notification = await Notification.create({
      recipient: recipientId,
      actor:     actorId,
      type,
      title:     template.title,
      body:      template.body,
      data,
    });

    // Real-time push
    try {
      const io = getIO();
      io.to(`user:${recipientId.toString()}`).emit('notification', notification);
    } catch {
      // Socket may not be up in tests/scripts — degrade gracefully
    }

    return notification;
  } catch (err) {
    logger.error('Failed to create notification:', err);
  }
};
