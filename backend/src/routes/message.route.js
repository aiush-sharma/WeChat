import express from "express";
import { protectRoute } from "../middlewares/auth.middleware.js";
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

router.get("/users", protectRoute, getUsersForSidebar);
router.get("/requests", protectRoute, getMessageRequests);
router.get("/:id", protectRoute, getMessages);

router.post("/send/:id", protectRoute, sendMessage);
router.post("/requests/:id/respond", protectRoute, respondToMessageRequest);
router.post("/users/:id/block", protectRoute, blockUser);
router.post("/users/:id/mute", protectRoute, updateMutedUser);
router.post("/users/:id/nickname", protectRoute, updateNickname);
router.post("/users/:id/report", protectRoute, reportUser);

export default router;
