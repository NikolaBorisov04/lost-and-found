import {Router} from 'express';
import { registerFaculty, addFacultyDomain, getFacultyByName } from '../controllers/faculty.controller.js';

const router = Router();

router.post('/register', registerFaculty);
router.post('/adddomain', addFacultyDomain);
router.get('/getbyname', getFacultyByName);

export default router;