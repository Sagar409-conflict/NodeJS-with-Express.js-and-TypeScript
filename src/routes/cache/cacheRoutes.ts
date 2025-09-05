import { Router } from 'express';
import { setCacheController, getCacheController } from '../../controllers/cache/cacheController';
const router = Router();

router.post('/', setCacheController);
router.get('/:key', getCacheController);

export default router;
