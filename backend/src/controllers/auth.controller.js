import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { generateToken, serializeUser } from "../lib/utils.js";
import SignupVerification from "../models/signupVerification.model.js";
import { sendSignupVerificationEmail } from "../lib/email.js";

const OTP_LIFETIME_MS = 10 * 60 * 1000;
const OTP_RESEND_DELAY_MS = 60 * 1000;
const MAX_OTP_ATTEMPTS = 5;
const MAX_OTP_RESENDS = 5;

const hashOtp = (email, otp) => {
  if (!process.env.JWT_SECRET) {
    const error = new Error("JWT_SECRET is not configured");
    error.code = "EMAIL_CONFIG";
    throw error;
  }
  return createHmac("sha256", process.env.JWT_SECRET)
    .update(`${email}:${otp}`)
    .digest("hex");
};

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const sendOtpResponse = async (record, otp, res) => {
  try {
    await sendSignupVerificationEmail(record.email, record.name, otp);
    return res.status(202).json({
      email: record.email,
      message: "A verification code has been sent to your email",
    });
  } catch (error) {
    record.lastSentAt = new Date(Date.now() - OTP_RESEND_DELAY_MS);
    await record.save();
    console.error("Signup verification email failed:", error.message);
    const isConfigurationError = error.code === "EMAIL_CONFIG";
    return res.status(isConfigurationError ? 503 : 502).json({
      message: isConfigurationError
        ? "Email verification is not configured"
        : "Unable to send the verification email. Please try again.",
    });
  }
};

export const signup = async (req, res) => {
  try {
    const { fullName, name, email, password } = req.body ?? {};
    const userName =
      typeof fullName === "string"
        ? fullName.trim()
        : typeof name === "string"
          ? name.trim()
          : "";
    if (!userName || typeof email !== "string" || typeof password !== "string")
      return res
        .status(400)
        .json({ message: "Name, email, and password are required" });

    if (userName.length > 80)
      return res
        .status(400)
        .json({ message: "Name must be 80 characters or less" });

    if (password.length < 6)
      return res
        .status(400)
        .json({ message: "the password cannot be less than 6 characters" });

    const normalizedEmail = email.trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    if (await User.exists({ email: normalizedEmail })) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const now = new Date();
    let verification = await SignupVerification.findOne({
      email: normalizedEmail,
    });
    const isActive = verification && verification.expiresAt > now;
    if (isActive && now - verification.lastSentAt < OTP_RESEND_DELAY_MS) {
      return res.status(429).json({
        message: "Wait a minute before requesting another code",
      });
    }
    if (isActive && verification.resendCount >= MAX_OTP_RESENDS) {
      return res.status(429).json({
        message: "Too many verification codes requested. Try again later.",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);
    const otp = String(randomInt(100000, 1000000));

    if (!verification) {
      verification = new SignupVerification({ email: normalizedEmail });
    } else if (isActive) {
      verification.resendCount += 1;
    } else {
      verification.resendCount = 0;
    }
    verification.name = userName;
    verification.passwordHash = hashedPassword;
    verification.otpHash = hashOtp(normalizedEmail, otp);
    verification.attempts = 0;
    verification.lastSentAt = now;
    verification.expiresAt = new Date(now.getTime() + OTP_LIFETIME_MS);
    await verification.save();

    return sendOtpResponse(verification, otp, res);
  } catch (error) {
    console.error("Signup error:", error.message);
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    if (error.code === "EMAIL_CONFIG") {
      return res.status(503).json({ message: "Email verification is not configured" });
    }
    return res.status(500).json({ message: "Unable to start signup" });
  }
};

export const resendSignupVerification = async (req, res) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: "Enter a valid email address" });
    }

    const verification = await SignupVerification.findOne({ email });
    if (!verification) {
      return res.status(404).json({
        message: "Signup verification not found. Please start signup again.",
      });
    }

    const now = new Date();
    const isActive = verification.expiresAt > now;
    if (isActive && now - verification.lastSentAt < OTP_RESEND_DELAY_MS) {
      return res.status(429).json({
        message: "Wait a minute before requesting another code",
      });
    }
    if (isActive && verification.resendCount >= MAX_OTP_RESENDS) {
      return res.status(429).json({
        message: "Too many verification codes requested. Try again later.",
      });
    }

    const otp = String(randomInt(100000, 1000000));
    verification.otpHash = hashOtp(email, otp);
    verification.attempts = 0;
    verification.resendCount = isActive ? verification.resendCount + 1 : 0;
    verification.lastSentAt = now;
    verification.expiresAt = new Date(now.getTime() + OTP_LIFETIME_MS);
    await verification.save();

    return sendOtpResponse(verification, otp, res);
  } catch (error) {
    console.error("Resend signup verification error:", error.message);
    if (error.code === "EMAIL_CONFIG") {
      return res.status(503).json({ message: "Email verification is not configured" });
    }
    return res.status(500).json({ message: "Unable to resend verification code" });
  }
};

export const verifySignupEmail = async (req, res) => {
  try {
    const email =
      typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";
    const otp = typeof req.body?.otp === "string" ? req.body.otp.trim() : "";
    if (!isValidEmail(email) || !/^\d{6}$/.test(otp)) {
      return res.status(400).json({ message: "Enter your email and 6-digit code" });
    }

    const verification = await SignupVerification.findOne({ email });
    if (!verification) {
      return res.status(404).json({ message: "Verification not found. Start signup again." });
    }
    if (verification.expiresAt <= new Date()) {
      return res.status(410).json({ message: "Code expired. Request a new one." });
    }
    if (verification.attempts >= MAX_OTP_ATTEMPTS) {
      return res.status(429).json({
        message: "Too many incorrect codes. Request a new code.",
      });
    }

    const expectedHash = Buffer.from(verification.otpHash, "hex");
    const submittedHash = Buffer.from(hashOtp(email, otp), "hex");
    if (!timingSafeEqual(expectedHash, submittedHash)) {
      const attemptUpdate = await SignupVerification.updateOne(
        {
          _id: verification._id,
          otpHash: verification.otpHash,
          expiresAt: { $gt: new Date() },
          attempts: { $lt: MAX_OTP_ATTEMPTS },
        },
        { $inc: { attempts: 1 } },
      );
      if (attemptUpdate.modifiedCount !== 1) {
        const latestVerification = await SignupVerification.findById(
          verification._id,
        );
        if (!latestVerification) {
          return res.status(404).json({
            message: "Verification not found. Start signup again.",
          });
        }
        if (latestVerification.expiresAt <= new Date()) {
          return res.status(410).json({
            message: "Code expired. Request a new one.",
          });
        }
        if (latestVerification.attempts >= MAX_OTP_ATTEMPTS) {
          return res.status(429).json({
            message: "Too many incorrect codes. Request a new code.",
          });
        }
      }
      return res.status(400).json({ message: "Incorrect verification code" });
    }

    const user = await User.create({
      name: verification.name,
      email: verification.email,
      password: verification.passwordHash,
      emailVerified: true,
    });
    await SignupVerification.deleteOne({ _id: verification._id });
    generateToken(user._id, res);
    return res.status(201).json(serializeUser(user));
  } catch (error) {
    console.error("Email verification error:", error.message);
    if (error.code === 11000) {
      return res.status(409).json({ message: "Email is already registered" });
    }
    return res.status(500).json({ message: "Unable to verify email" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body ?? {};
    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const isPasswordCorrect = await bcrypt.compare(password, user.password);
    if (!isPasswordCorrect) {
      return res.status(400).json({ message: "Invalid credentials" });
    }

    generateToken(user._id, res);

    res.status(200).json(serializeUser(user));
  } catch (error) {
    console.log("Error in login controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export const updateGender = async (req, res) => {
  try {
    const { gender } = req.body ?? {};
    if (gender !== "boy" && gender !== "girl") {
      return res.status(400).json({ message: "Choose boy or girl" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.user._id,
      { gender },
      { new: true, runValidators: true },
    );
    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }

    res.status(200).json(serializeUser(updatedUser));
  } catch (error) {
    console.error("Error saving gender:", error.message);
    res.status(500).json({ message: "Unable to save your choice" });
  }
};

export const logout = (req, res) => {
  try {
    res.clearCookie("jwt", {
      httpOnly: true,
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      secure: process.env.NODE_ENV === "production",
    });
    res.status(200).json({ message: "Logged out successfully" });
  } catch (error) {
    console.log("Error in logout controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};
