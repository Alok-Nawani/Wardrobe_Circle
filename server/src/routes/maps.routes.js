import { Router } from 'express';
import { geocode, autocomplete } from '../controllers/maps.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect); // Require auth to prevent API key abuse
router.get('/geocode',      geocode);
router.get('/autocomplete', autocomplete);

export default router;
