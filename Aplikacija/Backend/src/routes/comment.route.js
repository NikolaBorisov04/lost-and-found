import { Router } from "express";
import { createComment, getAllComments } from "../controllers/comment.controller.js";

const router = Router();

router.post('/create', createComment);
router.get('/getall', getAllComments);

export default router;