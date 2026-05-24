import { Router } from 'express';
import { createTimeout } from '../controllers/timeout.controller.js';

const router = Router();

router.post('/create', createTimeout);

export default router;