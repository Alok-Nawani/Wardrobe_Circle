import { Router } from 'express';
import { createReview, getListingReviews, getUserReviews } from '../controllers/review.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.post('/',                      protect, createReview);
router.get('/listing/:listingId',     getListingReviews);
router.get('/user/:userId',           getUserReviews);

export default router;
