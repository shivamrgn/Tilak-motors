import { Router } from 'express';
import { respondToQuote } from '../controllers/bookingController.js';

const router = Router();

router.post('/:quoteId/respond', respondToQuote);

export default router;
