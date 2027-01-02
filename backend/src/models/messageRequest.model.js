import mongoose from "mongoose";

const messageRequestSchema = new mongoose.Schema(
  {
    senderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiverId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: { type: String, default: "" },
    image: { type: String, default: "" },
    audio: { type: String, default: "" },
    audioDuration: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["pending", "accepted", "declined"],
      default: "pending",
    },
  },
  { timestamps: true },
);

messageRequestSchema.index({ senderId: 1, receiverId: 1 }, { unique: true });
messageRequestSchema.index({ status: 1 });

const MessageRequest = mongoose.model("MessageRequest", messageRequestSchema);

export default MessageRequest;
