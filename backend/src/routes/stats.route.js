import express from "express";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import { getCommunityStats } from "../controllers/stats.controller.js";

const router = express.Router();
const statsLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: "Too many stats requests. Please try again later.",
});

router.get("/", statsLimiter, getCommunityStats);

export default router;
