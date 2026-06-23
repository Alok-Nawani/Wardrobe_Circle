import { Router } from 'express';
import { getConversations, getRentalMessages } from '../controllers/message.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect);
router.get('/conversations',           getConversations);
router.get('/rental/:rentalId',        getRentalMessages);

export default router;
