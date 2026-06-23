import { Router } from 'express';
import {
  getMyNotifications, getUnreadCount, markAsRead, markAllAsRead,
} from '../controllers/notification.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/',                            getMyNotifications);
router.get('/unread-count',                getUnreadCount);
router.patch('/:notificationId/read',      markAsRead);
router.patch('/read-all',                  markAllAsRead);

export default router;
