import { Router } from "express";
import { changeDescription, createPost, deletePost, getAllPosts, getUserPosts, setAsFound } from "../controllers/post.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { uploadPostImage } from "../middleware/upload.middleware.js";

const router = Router();

router.post('/create', verifyToken, uploadPostImage, createPost);
router.post('/changedescription', verifyToken, changeDescription);
router.delete('/delete', verifyToken, deletePost);
router.get('/getall', getAllPosts);
router.get('/getuserposts/:userID', getUserPosts);
router.post('/found', verifyToken, setAsFound);

export default router;
