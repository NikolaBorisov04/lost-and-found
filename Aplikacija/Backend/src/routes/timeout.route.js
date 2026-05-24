import { Router } from 'express';
import { createTimeout, resetTimeout, setTimeout } from '../controllers/timeout.controller.js';

const router = Router();

router.post('/create', createTimeout);
router.post('/set', setTimeout);
router.post('/reset', resetTimeout);

export default router;