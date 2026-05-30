import { Router } from "express";
import { changeDescription, createPost, deletePost, getAllPosts, setAsFound } from "../controllers/post.controller.js";

const router = Router();

router.post('/create', createPost);
router.post('/changedescription', changeDescription);
router.delete('/delete', deletePost);
router.get('/getall', getAllPosts);
router.post('/found', setAsFound);

export default router;