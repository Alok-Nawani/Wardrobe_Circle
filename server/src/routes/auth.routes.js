import { Router } from 'express';
import {
  register, login, refresh, logout,
  verifyEmail, forgotPassword, resetPassword, googleCallback,
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/register',            authLimiter, register);
router.post('/login',               authLimiter, login);
router.post('/refresh',             refresh);
router.post('/logout',              protect, logout);
router.get('/verify-email/:token',  verifyEmail);
router.post('/forgot-password',     authLimiter, forgotPassword);
router.post('/reset-password/:token', resetPassword);

// Google OAuth — wired via Passport in app.js
router.get('/google/callback', googleCallback);

export default router;
