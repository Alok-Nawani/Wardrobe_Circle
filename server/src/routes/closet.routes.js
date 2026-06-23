import { Router } from 'express';
import { getMyCloset, addClosetItem, removeClosetItem } from '../controllers/closet.controller.js';
import { protect } from '../middleware/auth.js';
import { uploadSingle } from '../middleware/upload.js';

const router = Router();

router.use(protect);

router.get('/', getMyCloset);
router.post('/', uploadSingle('image'), addClosetItem);
router.delete('/:id', removeClosetItem);

export default router;
