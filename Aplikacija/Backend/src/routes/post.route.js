import { Router } from "express";
import { changeDescription, createPost, deletePost } from "../controllers/post.controller.js";

const router = Router();

router.post('/create', createPost);
router.post('/changedescription', changeDescription);
router.delete('/delete', deletePost);

export default router;