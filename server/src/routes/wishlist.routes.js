import { Router } from 'express';
import { getWishlist, toggleWishlist } from '../controllers/wishlist.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/',                  getWishlist);
router.post('/:listingId',       toggleWishlist);
router.delete('/:listingId',     toggleWishlist); // toggle handles both

export default router;
