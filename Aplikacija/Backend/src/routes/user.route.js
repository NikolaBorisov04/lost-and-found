import {Router} from 'express';
import {registerUser, loginUser, logoutUser, getUserByEmail, getAllUsers} from '../controllers/user.controller.js';
import { getAllFaculties } from '../controllers/faculty.controller.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/getuser', getUserByEmail);
router.get('/getall', getAllUsers);

export default router;