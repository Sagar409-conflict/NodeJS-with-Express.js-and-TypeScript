import { Router } from 'express';
import { processPaymentController } from '../../controllers/payment/paymentController';
const router = Router();

router.post('/charge', processPaymentController);

export default router;
