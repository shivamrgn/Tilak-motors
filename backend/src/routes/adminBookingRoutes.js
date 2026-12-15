import { Router } from 'express';
import {
  listAdminBookings,
  getAdminBookingById,
  updateBookingStatus,
  createQuoteForBooking,
  assignTruckAndDriver,
  addInternalNote,
  exportBookingsCsv,
} from '../controllers/bookingController.js';
import { requireAdminAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAdminAuth);

router.get('/export/csv', exportBookingsCsv);
router.get('/', listAdminBookings);
router.get('/:id', getAdminBookingById);
router.patch('/:id/status', updateBookingStatus);
router.post('/:id/quote', createQuoteForBooking);
router.patch('/:id/assign', assignTruckAndDriver);
router.post('/:id/notes', addInternalNote);

export default router;
