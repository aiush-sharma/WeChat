import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import {
  getMessages,
  getMessageRequests,
  getUsersForSidebar,
  sendMessage,
  respondToMessageRequest,
  blockUser,
  updateMutedUser,
  updateNickname,
  reportUser,
} from "../controllers/message.controller.js";

const router = express.Router();
const reportLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many reports submitted. Please try again later.",
});

router.get("/users", protectRoute, getUsersForSidebar);
router.get("/requests", protectRoute, getMessageRequests);
router.get("/:id", protectRoute, getMessages);

router.post("/send/:id", protectRoute, sendMessage);
router.post("/requests/:id/respond", protectRoute, respondToMessageRequest);
router.post("/users/:id/block", protectRoute, blockUser);
router.post("/users/:id/mute", protectRoute, updateMutedUser);
router.post("/users/:id/nickname", protectRoute, updateNickname);
router.post("/users/:id/report", protectRoute, reportLimiter, reportUser);

export default router;
