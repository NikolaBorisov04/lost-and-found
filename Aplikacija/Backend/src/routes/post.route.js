import { Router } from "express";
import { changeDescription, createPost, deletePost, getAllPosts, setAsFound } from "../controllers/post.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";

const router = Router();

router.post('/create', verifyToken, createPost);
router.post('/changedescription', verifyToken, changeDescription);
router.delete('/delete', verifyToken, deletePost);
router.get('/getall', getAllPosts);
router.post('/found', verifyToken, setAsFound);

export default router;