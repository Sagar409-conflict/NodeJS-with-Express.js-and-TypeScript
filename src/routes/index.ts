import { Router } from 'express';

import paymentRoutes from './payment/paymentRoutes';
import cacheRoutes from './cache/cacheRoutes';
import emailRoutes from './email/emailRoutes';
import smsRoutes from './sms/smsRoutes';
import userRoutes from './user/userRoutes';
import fileRoutes from './file/fileRoutes';
import exampleRoutes from './exampleRoutes';

const router = Router();

router.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

// Pipeline: mount all service routes
router.use('/payment', paymentRoutes);
router.use('/cache', cacheRoutes);
router.use('/email', emailRoutes);
router.use('/sms', smsRoutes);
router.use('/auth', userRoutes);
router.use('/files', fileRoutes);
router.use('/examples', exampleRoutes);

export default router;
