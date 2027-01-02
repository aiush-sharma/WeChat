import express from "express";
import {
  login,
  logout,
  resendSignupVerification,
  signup,
  verifySignupEmail,
  updateGender,
} from "../controllers/auth.controller.js";
import { protectRoute } from "../middlewares/auth.middleware.js";
import { createRateLimiter } from "../middlewares/rateLimit.middleware.js";
import { checkAuth, updateProfile } from "../lib/utils.js";

const router = express.Router();

const loginLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many login attempts. Try again later.",
});
const signupLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: "Too many signup attempts. Try again later.",
});
const verifyLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: "Too many verification attempts. Try again later.",
});

router.get(
  "/check",
  (req, res, next) => {
    if (!req.cookies?.jwt) {
      return res.status(200).json(null);
    }
    return protectRoute(req, res, next);
  },
  checkAuth,
);
router.post("/login", loginLimiter, login);
router.post("/logout", logout);
router.post("/signup", signupLimiter, signup);
router.post("/signup/resend-verification", signupLimiter, resendSignupVerification);
router.post("/signup/verify-email", verifyLimiter, verifySignupEmail);
router.post("/update-profile", protectRoute, updateProfile);
router.post("/update-gender", protectRoute, updateGender);

export default router;
