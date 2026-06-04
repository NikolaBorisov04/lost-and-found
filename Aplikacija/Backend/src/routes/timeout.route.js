import { Router } from 'express';
import { banUser, createTimeout, deleteTimeout, getAllTimeouts, getTimeout, resetTimeout, setTimeout, unbanUser } from '../controllers/timeout.controller.js';
import { verifyModerator, verifyAdmin } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/create', verifyModerator, createTimeout);
router.post('/set', verifyModerator, setTimeout);
router.post('/reset', verifyModerator, resetTimeout);
router.delete('/delete', verifyModerator, deleteTimeout);
router.get('/getall', verifyModerator, getAllTimeouts);
router.get('/get', verifyModerator, getTimeout);
router.post('/ban', verifyAdmin, banUser);
router.post('/unban', verifyAdmin, unbanUser);

export default router;