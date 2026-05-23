import {Router} from 'express';
import { registerFaculty, addFacultyDomain, getFacultyByName, getAllFaculties } from '../controllers/faculty.controller.js';

const router = Router();

router.post('/register', registerFaculty);
router.post('/adddomain', addFacultyDomain);
router.get('/getbyname', getFacultyByName);
router.get('/getall', getAllFaculties);

export default router;