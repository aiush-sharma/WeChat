import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import {
  createPost,
  deletePost,
  getUserProfilePosts,
  toggleLikePost,
} from "../controllers/post.controller.js";

const router = express.Router();

router.get("/user/:userId", protectRoute, getUserProfilePosts);
router.post("/", protectRoute, createPost);
router.post("/:id/like", protectRoute, toggleLikePost);
router.delete("/:id", protectRoute, deletePost);

export default router;
