import { Router } from 'express';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { getOffice, setOffice, recordEvent, syncEvents, listEvents } from '../controllers/geofenceController.js';

const router = Router();

router.get('/office', authenticate, getOffice);
router.post('/office', authenticate, authorizeRoles('admin'), setOffice);
router.post('/event', authenticate, recordEvent);
router.post('/sync', authenticate, syncEvents);
router.get('/events', authenticate, listEvents);

export default router;

