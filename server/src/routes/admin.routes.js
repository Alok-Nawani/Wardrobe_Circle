import { Router } from 'express';
import {
  getDashboardStats, adminGetUsers, banUser,
  adminGetReports, resolveReport,
  adminToggleListingApproval, resolveDispute,
} from '../controllers/admin.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();

router.use(protect, authorize('admin')); // All admin routes: must be authenticated admin

router.get('/dashboard/stats',                      getDashboardStats);
router.get('/users',                                adminGetUsers);
router.patch('/users/:userId/ban',                  banUser);
router.get('/reports',                              adminGetReports);
router.patch('/reports/:reportId/resolve',          resolveReport);
router.patch('/listings/:listingId/approve',        adminToggleListingApproval);
router.patch('/rentals/:rentalId/resolve-dispute',  resolveDispute);

export default router;
