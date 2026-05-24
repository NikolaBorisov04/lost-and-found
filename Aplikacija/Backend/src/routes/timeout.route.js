import { Router } from 'express';
import { createTimeout, deleteTimeout, resetTimeout, setTimeout } from '../controllers/timeout.controller.js';

const router = Router();

router.post('/create', createTimeout);
router.post('/set', setTimeout);
router.post('/reset', resetTimeout);
router.delete('/delete', deleteTimeout);

export default router;