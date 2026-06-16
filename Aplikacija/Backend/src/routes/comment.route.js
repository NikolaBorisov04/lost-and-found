import { Router } from "express";
import { createComment, deleteComment, deletePostComments, deleteUserComments, editComment, getAllComments, getPostComments, getUserComments } from "../controllers/comment.controller.js";
import { verifyToken, verifyAdmin } from "../middleware/auth.middleware.js";

const router = Router();

router.post('/create', verifyToken, createComment);
router.get('/getall', getAllComments);
router.delete('/delete', verifyToken, deleteComment);
router.get('/getpostcomms/:postID', getPostComments);
router.get('/getusercomms/:userID', getUserComments);
router.delete('/deletepostcomms', verifyAdmin, deletePostComments);
router.delete('/deleteusercomms', verifyAdmin, deleteUserComments);
router.post('/edit', verifyToken, editComment);

export default router;