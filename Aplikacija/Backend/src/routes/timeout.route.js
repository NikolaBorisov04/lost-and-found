import { Router } from 'express';
import { createTimeout, deleteTimeout, getAllTimeouts, getTimeout, resetTimeout, setTimeout } from '../controllers/timeout.controller.js';

const router = Router();

router.post('/create', createTimeout);
router.post('/set', setTimeout);
router.post('/reset', resetTimeout);
router.delete('/delete', deleteTimeout);
router.get('/getall', getAllTimeouts);
router.get('/get', getTimeout);

export default router;