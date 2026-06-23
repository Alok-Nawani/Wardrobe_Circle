import { Router } from 'express';
import {
  getMe, updateMe, uploadAvatar, getPublicProfile,
  getUserListings, deactivateAccount,
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';

const router = Router();

router.get('/me',             protect, getMe);
router.patch('/me',           protect, updateMe);
router.patch('/me/avatar',    protect, uploadSingle('avatar'), uploadAvatar);
router.delete('/me',          protect, deactivateAccount);
router.get('/:userId',        getPublicProfile);
router.get('/:userId/listings', getUserListings);

export default router;
