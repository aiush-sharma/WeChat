import mongoose from "mongoose";
const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true, minlength: 6 },
    emailVerified: { type: Boolean, default: false },
    profilePic: { type: String, default: "" },
    bio: { type: String, default: "", maxlength: 160, trim: true },
    gender: { type: String, enum: ["boy", "girl"], default: null },
    blockedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    mutedUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    nicknames: [
      {
        _id: false,
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        nickname: { type: String, maxlength: 32, trim: true, required: true },
      },
    ],
  },
  { timestamps: true },
);

export const User = mongoose.model("User", userSchema);
