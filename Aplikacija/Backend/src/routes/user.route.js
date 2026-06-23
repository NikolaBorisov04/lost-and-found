import {Router} from 'express';
import {registerUser, loginUser, logoutUser, getUserByEmail, getAllUsers, setUserRank, changeUserPassword, changeUsername, deleteUser, deleteUserAsAdmin, refreshUserToken, getUserById, updateProfilePicture, timeoutUser, untimeoutUser, banUser, unbanUser} from '../controllers/user.controller.js';
import { getAllFaculties } from '../controllers/faculty.controller.js';
import { verifyToken, verifyAdmin, verifyModerator } from '../middleware/auth.middleware.js';
import { uploadSingle } from '../middleware/upload.middleware.js';

const router = Router();

router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/refresh-token', refreshUserToken);
router.post('/logout', verifyToken, logoutUser);
router.get('/getuserbyemail/:email', verifyToken, getUserByEmail);
router.get('/getuserbyid/:id', verifyToken, getUserById);
router.get('/getall', verifyModerator, getAllUsers);
router.post('/setrank', verifyAdmin, setUserRank);
router.post('/changepassword', verifyToken, changeUserPassword);
router.post('/changeusername', verifyToken, changeUsername);
router.post('/updateprofilepicture', verifyToken, uploadSingle, updateProfilePicture);
router.delete('/deleteuser', verifyToken, deleteUser);
router.delete('/deleteuserasadmin', verifyAdmin, deleteUserAsAdmin);

router.put('/admin/users/:id/timeout', verifyModerator, timeoutUser);
router.put('/admin/users/:id/untimeout', verifyModerator, untimeoutUser);
router.put('/admin/users/:id/ban', verifyModerator, banUser);
router.put('/admin/users/:id/unban', verifyModerator, unbanUser);

export default router;
