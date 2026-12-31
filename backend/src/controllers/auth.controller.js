import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import { generateToken, serializeUser } from "../lib/utils.js";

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

    if (password.length < 6)
      return res
        .status(400)
        .json({ message: "the password cannot be less than 6 characters" });

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (user) return res.status(400).json({ message: "email already exists " });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      name: userName,
      email: normalizedEmail,
      password: hashedPassword,
    });
    await newUser.save();
    generateToken(newUser._id, res);
    return res.status(201).json(serializeUser(newUser));
  } catch (error) {
    console.error("Signup error:", error);
    if (error.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    return res.status(500).json({ message: "Unable to create account" });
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
