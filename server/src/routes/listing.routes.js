import { Router } from 'express';
import {
  createListing, getListings, getNearbyListings, searchListings,
  getListingById, updateListing, deleteListing, updateAvailability,
} from '../controllers/listing.controller.js';
import { protect, optionalAuth } from '../middleware/auth.js';
import { uploadImages } from '../middleware/upload.js';
import { createListingLimiter } from '../middleware/rateLimit.js';

const router = Router();

router.post('/',            protect, createListingLimiter, uploadImages('images', 6), createListing);
router.get('/',             optionalAuth, getListings);
router.get('/nearby',       getNearbyListings);
router.get('/search',       searchListings);
router.get('/:listingId',   optionalAuth, getListingById);
router.patch('/:listingId', protect, updateListing);
router.delete('/:listingId',protect, deleteListing);
router.patch('/:listingId/availability', protect, updateAvailability);
router.get('/:listingId/availability',   getListingById); // returns availability sub-doc

export default router;
