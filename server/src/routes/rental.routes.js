import { Router } from 'express';
import {
  requestRental, getMyRentals, getMyLendings, getRentalById,
  approveRental, rejectRental, activateRental, completeRental,
  cancelRental, disputeRental,
} from '../controllers/rental.controller.js';
import { protect } from '../middleware/auth.js';

const router = Router();

router.use(protect); // All rental routes require auth

router.post('/request',                    requestRental);
router.get('/my/renting',                  getMyRentals);
router.get('/my/lending',                  getMyLendings);
router.get('/:rentalId',                   getRentalById);
router.patch('/:rentalId/approve',         approveRental);
router.patch('/:rentalId/reject',          rejectRental);
router.patch('/:rentalId/activate',        activateRental);
router.patch('/:rentalId/complete',        completeRental);
router.patch('/:rentalId/cancel',          cancelRental);
router.post('/:rentalId/dispute',          disputeRental);

export default router;
