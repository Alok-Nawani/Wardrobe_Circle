import { Router } from 'express';
import { getStylistRecommendation } from '../controllers/ai.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

// Protect all AI routes since they rely on the user's digital twin closet
router.use(protect);

router.post('/stylist', getStylistRecommendation);

export default router;
