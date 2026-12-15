import { Router } from 'express';
import {
  getPublicTrucks,
  getPublicTruckById,
  trackPublicShipment,
} from '../controllers/publicController.js';

const router = Router();

router.get('/trucks', getPublicTrucks);
router.get('/trucks/:id', getPublicTruckById);
router.get('/shipments/track/:trackingId', trackPublicShipment);

export default router;
