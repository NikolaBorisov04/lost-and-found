import {Router} from 'express';
import {registerUser, loginUser, logoutUser, getUserByEmail} from '../controllers/user.controller.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/getuser', getUserByEmail);

export default router;