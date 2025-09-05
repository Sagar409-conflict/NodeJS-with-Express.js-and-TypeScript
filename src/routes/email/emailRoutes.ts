import { Router } from 'express';
import { sendEmailController } from '../../controllers/email/emailController';
const router = Router();

router.post('/send', sendEmailController);

export default router;
