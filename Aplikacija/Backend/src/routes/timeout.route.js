import { Router } from 'express';
import { banUser, createTimeout, deleteTimeout, getAllTimeouts, getTimeout, resetTimeout, setTimeout, unbanUser } from '../controllers/timeout.controller.js';

const router = Router();

router.post('/create', createTimeout);
router.post('/set', setTimeout);
router.post('/reset', resetTimeout);
router.delete('/delete', deleteTimeout);
router.get('/getall', getAllTimeouts);
router.get('/get', getTimeout);
router.post('/ban', banUser);
router.post('/unban', unbanUser);

export default router;