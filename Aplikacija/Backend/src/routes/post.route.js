import { Router } from "express";
import { createPost, deletePost, editPost, getAllPosts, getUserPosts, toggleItemFound } from "../controllers/post.controller.js";
import { verifyToken } from "../middleware/auth.middleware.js";
import { uploadPostImage } from "../middleware/upload.middleware.js";

const router = Router();

router.post('/create', verifyToken, uploadPostImage, createPost);
router.post('/editpost', verifyToken, uploadPostImage, editPost);
router.delete('/delete', verifyToken, deletePost);
router.get('/getall', verifyToken, getAllPosts);
router.get('/getuserposts/:userID', verifyToken, getUserPosts);
router.post('/found', verifyToken, toggleItemFound);

export default router;
