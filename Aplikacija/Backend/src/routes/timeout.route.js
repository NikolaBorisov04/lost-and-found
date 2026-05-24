import { Router } from 'express';
import { createTimeout, setTimeout } from '../controllers/timeout.controller.js';

const router = Router();

router.post('/create', createTimeout);
router.post('/set', setTimeout);

export default router;