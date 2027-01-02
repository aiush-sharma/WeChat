import jwt from "jsonwebtoken";
import { User } from "../models/user.model.js";
import { isValidImageDataUrl, MEDIA_LIMITS } from "./validateMedia.js";

export const generateToken = (userId, res) => {
  const token = jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  res.cookie("jwt", token, {
    maxAge: 7 * 24 * 60 * 60 * 1000, //ms
    httpOnly: true,
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
    secure: process.env.NODE_ENV === "production",
  });
  return token;
};

export const serializeUser = (user) => ({
  _id: user._id,
  name: user.name,
  fullName: user.name,
  email: user.email,
  profilePic: user.profilePic,
  bio: user.bio || "",
  gender: user.gender || null,
  blockedUsers: user.blockedUsers || [],
  mutedUsers: user.mutedUsers || [],
  nicknames: (user.nicknames || []).map((entry) => ({
    userId: String(entry.userId),
    nickname: entry.nickname,
  })),
  createdAt: user.createdAt,
});

const MAX_BIO_LENGTH = 160;

export const updateProfile = async (req, res) => {
  try {
    const { profilePic, bio } = req.body ?? {};
    const userId = req.user._id;
    const updates = {};

    if (profilePic !== undefined) {
      if (!isValidImageDataUrl(profilePic, MEDIA_LIMITS.profilePic)) {
        return res.status(400).json({
          message: "Upload a valid JPG, PNG, WebP, or GIF image under 1.5 MB",
        });
      }
      updates.profilePic = profilePic;
    }

    if (bio !== undefined) {
      if (typeof bio !== "string") {
        return res.status(400).json({ message: "Bio must be text" });
      }
      const trimmedBio = bio.trim();
      if (trimmedBio.length > MAX_BIO_LENGTH) {
        return res.status(400).json({
          message: `Bio must be ${MAX_BIO_LENGTH} characters or less`,
        });
      }
      updates.bio = trimmedBio;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Provide a profile pic or bio to update" });
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updates },
      { new: true, runValidators: true }
    ).select("-password");

    if (!updatedUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(serializeUser(updatedUser));
  } catch (error) {
    console.log("error in update profile:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

export const checkAuth = (req, res) => {
  try {
    res.status(200).json(serializeUser(req.user));
  } catch (error) {
    console.log("Error in checkAuth controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};