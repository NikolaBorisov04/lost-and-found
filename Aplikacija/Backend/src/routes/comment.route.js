import { Router } from "express";
import { createComment, deleteComment, getAllComments, getPostComments } from "../controllers/comment.controller.js";

const router = Router();

router.post('/create', createComment);
router.get('/getall', getAllComments);
router.delete('/delete', deleteComment);
router.get('/getpostcomms', getPostComments);

export default router;