import { Router } from 'express';
import {
  createBooking,
  getPublicBookingStatus,
} from '../controllers/bookingController.js';
import { bookingRateLimiter } from '../middleware/rateLimiter.js';
import { uploadGoodsPhotos } from '../middleware/upload.js';

const router = Router();

router.post('/', bookingRateLimiter, uploadGoodsPhotos, createBooking);
router.get('/status', getPublicBookingStatus);

export default router;
