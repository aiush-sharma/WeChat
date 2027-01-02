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
import { checkAuth, updateProfile } from "../lib/utils.js";

const router = express.Router();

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
router.post("/login", login);
router.post("/logout", logout);
router.post("/signup", signup);
router.post("/signup/resend-verification", resendSignupVerification);
router.post("/signup/verify-email", verifySignupEmail);
router.post("/update-profile", protectRoute, updateProfile);
router.post("/update-gender", protectRoute, updateGender);

export default router;
