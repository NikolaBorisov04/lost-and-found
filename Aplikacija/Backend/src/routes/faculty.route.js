import {Router} from 'express';
import { registerFaculty, addFacultyDomain, getFacultyByName, getAllFaculties, deleteFaculty } from '../controllers/faculty.controller.js';

const router = Router();

router.post('/register', registerFaculty);
router.post('/adddomain', addFacultyDomain);
router.get('/getbyname', getFacultyByName);
router.get('/getall', getAllFaculties);
router.delete('/deletefaculty', deleteFaculty);

export default router;