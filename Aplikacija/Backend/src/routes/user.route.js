import {Router} from 'express';
import {registerUser, loginUser, logoutUser, getUserByEmail, getAllUsers, setUserRank, changeUserPassword} from '../controllers/user.controller.js';
import { getAllFaculties } from '../controllers/faculty.controller.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);
router.get('/getuser', getUserByEmail);
router.get('/getall', getAllUsers);
router.post('/setrank', setUserRank);
router.post('/changepassword', changeUserPassword);

export default router;