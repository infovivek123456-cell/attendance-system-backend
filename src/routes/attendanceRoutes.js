import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { checkIn, checkOut, activity, listByMonth, todayStatus, listDay, adminMonthForUser } from '../controllers/attendanceController.js';

const router = Router();

router.post('/checkin', authenticate, checkIn);
router.post('/checkout', authenticate, checkOut);
router.post('/activity', authenticate, activity);
router.get('/month', authenticate, listByMonth);
router.get('/status', authenticate, todayStatus);
router.get('/day', authenticate, listDay);
router.get('/admin/:userId/month', authenticate, authorizeRoles('admin'), adminMonthForUser);

export default router;


