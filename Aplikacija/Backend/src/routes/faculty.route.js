import {Router} from 'express';
import { registerFaculty, addFacultyDomain, getFacultyByName, getAllFaculties, deleteFaculty, getFacultyById } from '../controllers/faculty.controller.js';
import { verifyAdmin, verifyToken } from '../middleware/auth.middleware.js';

const router = Router();

router.post('/register', verifyAdmin, registerFaculty);
router.post('/adddomain', verifyAdmin, addFacultyDomain);
router.get('/getbyname', verifyAdmin, getFacultyByName);
router.get('/getall', verifyAdmin, getAllFaculties);
router.delete('/deletefaculty', verifyAdmin, deleteFaculty);
router.get('/getfacultybyid/:id', verifyToken, getFacultyById);

export default router;