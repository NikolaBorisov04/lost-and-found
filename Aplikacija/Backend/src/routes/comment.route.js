import { Router } from "express";
import { createComment, deleteComment, deletePostComments, deleteUserComments, editComment, getAllComments, getPostComments, getUserComments } from "../controllers/comment.controller.js";

const router = Router();

router.post('/create', createComment);
router.get('/getall', getAllComments);
router.delete('/delete', deleteComment);
router.get('/getpostcomms', getPostComments);
router.get('/getusercomms', getUserComments);
router.delete('/deletepostcomms', deletePostComments);
router.delete('/deleteusercomms', deleteUserComments);
router.post('/edit', editComment);

export default router;