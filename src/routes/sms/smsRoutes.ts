import { Router } from 'express';
import { sendSmsController } from '../../controllers/sms/smsController';
const router = Router();

router.post('/send', sendSmsController);

export default router;
