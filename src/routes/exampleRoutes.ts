import { Router } from 'express';
import { exampleController } from '../controllers/exampleController';

const router = Router();

/**
 * Example routes demonstrating the new error handling system
 * These routes can be accessed at /api/v1/examples/...
 */

// GET /api/v1/examples/errors?action=validation|auth|notfound|conflict|success
router.get('/errors', exampleController.handleDifferentErrors);

// POST /api/v1/examples/async
router.post('/async', exampleController.asyncExample);

export default router;
