import { Router } from "express";
import { createPost, deletePost } from "../controllers/post.controller.js";

const router = Router();

router.post('/create', createPost);
router.post('/delete', deletePost);

export default router;