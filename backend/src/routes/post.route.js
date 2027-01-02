import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import {
  createPost,
  deletePost,
  getUserProfilePosts,
  toggleLikePost,
} from "../controllers/post.controller.js";

const router = express.Router();
const createPostLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many posts created. Please wait before posting again.",
});

router.get("/user/:userId", protectRoute, getUserProfilePosts);
router.post("/", protectRoute, createPostLimiter, createPost);
router.post("/:id/like", protectRoute, toggleLikePost);
router.delete("/:id", protectRoute, deletePost);

export default router;
