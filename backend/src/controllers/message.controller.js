import mongoose from "mongoose";
import { User } from "../models/user.model.js";
import Message from "../models/message.model.js";
import MessageRequest from "../models/messageRequest.model.js";
import Report from "../models/report.model.js";
import { getReceiverSocketId, io } from "../lib/socket.js";
import {
  isValidAudioDataUrl,
  isValidImageDataUrl,
  MEDIA_LIMITS,
} from "../lib/validateMedia.js";

const isBlocked = (user, otherUserId) =>
  user.blockedUsers?.some((id) => String(id) === String(otherUserId));

const hasAcceptedRequest = (requests) =>
  requests.some((request) => request.status === "accepted");

const findRequests = (firstUserId, secondUserId) =>
  MessageRequest.find({
    $or: [
      { senderId: firstUserId, receiverId: secondUserId },
      { senderId: secondUserId, receiverId: firstUserId },
    ],
  });

const getRelationship = async (user, otherUserId) => {
  const otherUser = await User.findById(otherUserId).select("blockedUsers");
  if (!otherUser) return { status: "unavailable" };
  if (isBlocked(user, otherUserId) || isBlocked(otherUser, user._id)) {
    return { status: "blocked" };
  }

  const requests = await findRequests(user._id, otherUserId);
  if (hasAcceptedRequest(requests)) return { status: "accepted" };

  const request = requests.find((item) => item.status !== "accepted");
  if (!request) return { status: "new" };

  return {
    status: request.status,
    direction: String(request.receiverId) === String(user._id) ? "incoming" : "outgoing",
  };
};

export const getUsersForSidebar = async (req, res) => {
  try {
    const filteredUsers = await User.find({
      $and: [
        { _id: { $ne: req.user._id } },
        { _id: { $nin: req.user.blockedUsers || [] } },
        { blockedUsers: { $ne: req.user._id } },
      ],
    }).select("-password -email -blockedUsers -mutedUsers -nicknames");

    res.status(200).json(
      filteredUsers.map((user) => ({
        ...user.toObject(),
        fullName: user.name,
      })),
    );
  } catch (error) {
    console.error("Error in getUsersForSidebar:", error.message);
    res.status(500).json({ message: "Unable to load contacts" });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { id: otherUserId } = req.params;
    if (!mongoose.isValidObjectId(otherUserId)) {
      return res.status(400).json({ message: "Invalid user" });
    }

    const relationship = await getRelationship(req.user, otherUserId);
    if (relationship.status === "unavailable") {
      return res.status(404).json({ message: "User not found" });
    }
    if (relationship.status !== "accepted") {
      return res.status(200).json({ messages: [], relationship });
    }

    const messages = await Message.find({
      $or: [
        { senderId: req.user._id, receiverId: otherUserId },
        { senderId: otherUserId, receiverId: req.user._id },
      ],
    }).sort({ createdAt: 1 });

    res.status(200).json({ messages, relationship });
  } catch (error) {
    console.error("Error in getMessages controller:", error.message);
    res.status(500).json({ message: "Unable to load messages" });
  }
};

export const getMessageRequests = async (req, res) => {
  try {
    const requests = await MessageRequest.find({
      receiverId: req.user._id,
      status: "pending",
    })
      .populate("senderId", "name profilePic")
      .sort({ createdAt: -1 });

    res.status(200).json(
      requests.map((request) => ({
        _id: request._id,
        sender: {
          _id: request.senderId._id,
          fullName: request.senderId.name,
          profilePic: request.senderId.profilePic,
        },
        text: request.text,
        image: request.image,
        audio: request.audio || "",
        audioDuration: request.audioDuration || 0,
        createdAt: request.createdAt,
      })),
    );
  } catch (error) {
    console.error("Error in getMessageRequests:", error.message);
    res.status(500).json({ message: "Unable to load message requests" });
  }
};

const MAX_MESSAGE_TEXT_LENGTH = 4000;

export const sendMessage = async (req, res) => {
  try {
    const { text, image, audio, audioDuration } = req.body ?? {};
    const { id: receiverId } = req.params;
    const sender = req.user;

    if (!mongoose.isValidObjectId(receiverId) || String(receiverId) === String(sender._id)) {
      return res.status(400).json({ message: "Invalid recipient" });
    }
    const cleanText = typeof text === "string" ? text.trim() : "";
    const cleanImage = typeof image === "string" && image ? image : "";
    const cleanAudio = typeof audio === "string" && audio ? audio : "";

    if (!cleanText && !cleanImage && !cleanAudio) {
      return res.status(400).json({ message: "A message, image, or voice note is required" });
    }
    if (cleanText.length > MAX_MESSAGE_TEXT_LENGTH) {
      return res.status(400).json({
        message: `Message must be ${MAX_MESSAGE_TEXT_LENGTH} characters or less`,
      });
    }
    if (cleanImage && !isValidImageDataUrl(cleanImage, MEDIA_LIMITS.chatImage)) {
      return res.status(400).json({
        message: "Upload a valid JPG, PNG, WebP, or GIF image",
      });
    }
    if (cleanAudio && !isValidAudioDataUrl(cleanAudio, MEDIA_LIMITS.audio)) {
      return res.status(400).json({ message: "Invalid or oversized voice message" });
    }

    const cleanDuration =
      typeof audioDuration === "number" && Number.isFinite(audioDuration)
        ? Math.min(600, Math.max(0, Math.round(audioDuration)))
        : 0;

    const receiver = await User.findById(receiverId).select("blockedUsers");
    if (!receiver) return res.status(404).json({ message: "User not found" });
    if (isBlocked(sender, receiverId) || isBlocked(receiver, sender._id)) {
      return res.status(403).json({ message: "This conversation is unavailable" });
    }

    const requests = await findRequests(sender._id, receiverId);
    if (!hasAcceptedRequest(requests)) {
      const previousRequest = requests.find(
        (request) => request.status === "declined",
      );
      if (previousRequest) {
        return res.status(403).json({ message: "This message request was declined" });
      }

      const incomingPending = requests.find(
        (request) =>
          request.status === "pending" &&
          String(request.senderId) === String(receiverId),
      );
      if (incomingPending) {
        return res.status(403).json({
          message: "Accept or decline their message request before replying",
        });
      }

      let request = requests.find(
        (item) =>
          item.status === "pending" &&
          String(item.senderId) === String(sender._id),
      );
      if (!request) {
        request = await MessageRequest.create({
          senderId: sender._id,
          receiverId,
          text: cleanText,
          image: cleanImage,
          audio: cleanAudio,
          audioDuration: cleanAudio ? cleanDuration : 0,
        });
        const receiverSocketId = getReceiverSocketId(receiverId);
        if (receiverSocketId) {
          io.to(receiverSocketId).emit("newMessageRequest", {
            _id: request._id,
            sender: {
              _id: sender._id,
              fullName: sender.name,
              profilePic: sender.profilePic,
            },
            text: request.text,
            image: request.image,
            audio: request.audio,
            audioDuration: request.audioDuration,
            createdAt: request.createdAt,
          });
        }
      }
      return res.status(202).json({ requestPending: true });
    }

    const newMessage = new Message({
      senderId: sender._id,
      receiverId,
      text: cleanText,
      image: cleanImage || undefined,
      audio: cleanAudio,
      audioDuration: cleanAudio ? cleanDuration : 0,
    });

    const receiverSocketId = getReceiverSocketId(receiverId);
    if (receiverSocketId) newMessage.deliveredAt = new Date();
    await newMessage.save();

    if (receiverSocketId) {
      io.to(receiverSocketId).emit("newMessage", newMessage);
    }

    res.status(201).json(newMessage);
  } catch (error) {
    console.error("Error in sendMessage controller:", error.message);
    res.status(500).json({ message: "Unable to send message" });
  }
};

export const respondToMessageRequest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid message request" });
    }
    const request = await MessageRequest.findOne({
      _id: req.params.id,
      receiverId: req.user._id,
      status: "pending",
    });
    if (!request) {
      return res.status(404).json({ message: "Message request not found" });
    }

    const sender = await User.findById(request.senderId).select("blockedUsers");
    if (!sender || isBlocked(req.user, sender._id) || isBlocked(sender, req.user._id)) {
      return res.status(403).json({ message: "This conversation is unavailable" });
    }

    if (req.body.action === "accept") {
      const accepted = await MessageRequest.findOneAndUpdate(
        {
          _id: request._id,
          receiverId: req.user._id,
          status: "pending",
        },
        { $set: { status: "accepted" } },
        { new: true },
      );
      if (!accepted) {
        return res.status(409).json({ message: "Message request was already handled" });
      }
      await Message.create({
        senderId: accepted.senderId,
        receiverId: accepted.receiverId,
        text: accepted.text,
        image: accepted.image,
        audio: accepted.audio || "",
        audioDuration: accepted.audioDuration || 0,
        deliveredAt: new Date(),
      });
      const senderSocketId = getReceiverSocketId(accepted.senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit("messageRequestAccepted", {
          userId: String(req.user._id),
          fullName: req.user.name,
        });
      }
      return res.status(200).json({ status: "accepted" });
    }

    if (req.body.action === "decline") {
      const declined = await MessageRequest.findOneAndUpdate(
        {
          _id: request._id,
          receiverId: req.user._id,
          status: "pending",
        },
        { $set: { status: "declined" } },
        { new: true },
      );
      if (!declined) {
        return res.status(409).json({ message: "Message request was already handled" });
      }
      const senderSocketId = getReceiverSocketId(declined.senderId);
      if (senderSocketId) {
        io.to(senderSocketId).emit("messageRequestDeclined", {
          userId: String(req.user._id),
          fullName: req.user.name,
        });
      }
      return res.status(200).json({ status: "declined" });
    }

    return res.status(400).json({ message: "Choose accept or decline" });
  } catch (error) {
    console.error("Error responding to message request:", error.message);
    res.status(500).json({ message: "Unable to update message request" });
  }
};

export const blockUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id) || String(id) === String(req.user._id)) {
      return res.status(400).json({ message: "Invalid user" });
    }
    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });
    await User.updateOne({ _id: req.user._id }, { $addToSet: { blockedUsers: id } });
    await MessageRequest.updateMany(
      {
        status: "pending",
        $or: [
          { senderId: req.user._id, receiverId: id },
          { senderId: id, receiverId: req.user._id },
        ],
      },
      { $set: { status: "declined" } },
    );
    res.status(200).json({ message: "User blocked" });
  } catch (error) {
    console.error("Error blocking user:", error.message);
    res.status(500).json({ message: "Unable to block user" });
  }
};

export const updateMutedUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id) || String(id) === String(req.user._id)) {
      return res.status(400).json({ message: "Invalid user" });
    }
    if (!(await User.exists({ _id: id }))) {
      return res.status(404).json({ message: "User not found" });
    }
    const update = req.body.muted
      ? { $addToSet: { mutedUsers: id } }
      : { $pull: { mutedUsers: id } };
    await User.updateOne({ _id: req.user._id }, update);
    res.status(200).json({ muted: Boolean(req.body.muted) });
  } catch (error) {
    console.error("Error updating mute setting:", error.message);
    res.status(500).json({ message: "Unable to update mute setting" });
  }
};

const MAX_NICKNAME_LENGTH = 32;

export const updateNickname = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id) || String(id) === String(req.user._id)) {
      return res.status(400).json({ message: "Invalid user" });
    }
    if (!(await User.exists({ _id: id }))) {
      return res.status(404).json({ message: "User not found" });
    }
    if (typeof req.body?.nickname !== "string") {
      return res.status(400).json({ message: "Nickname must be text" });
    }

    const nickname = req.body.nickname.trim();
    if (nickname.length > MAX_NICKNAME_LENGTH) {
      return res.status(400).json({
        message: `Nickname must be ${MAX_NICKNAME_LENGTH} characters or less`,
      });
    }

    await User.updateOne(
      { _id: req.user._id },
      { $pull: { nicknames: { userId: id } } },
    );

    if (nickname) {
      await User.updateOne(
        { _id: req.user._id },
        { $push: { nicknames: { userId: id, nickname } } },
      );
    }

    const updatedUser = await User.findById(req.user._id)
      .select("nicknames")
      .lean();
    const nicknames = (updatedUser?.nicknames || []).map((entry) => ({
      userId: String(entry.userId),
      nickname: entry.nickname,
    }));

    return res.status(200).json({ userId: id, nickname, nicknames });
  } catch (error) {
    console.error("Error updating nickname:", error.message);
    return res.status(500).json({ message: "Unable to update nickname" });
  }
};

export const reportUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id) || String(id) === String(req.user._id)) {
      return res.status(400).json({ message: "Invalid user" });
    }
    if (!(await User.exists({ _id: id }))) {
      return res.status(404).json({ message: "User not found" });
    }
    await Report.create({
      reporterId: req.user._id,
      reportedUserId: id,
      reason: typeof req.body.reason === "string" ? req.body.reason : "",
    });
    res.status(201).json({ message: "Report submitted" });
  } catch (error) {
    console.error("Error reporting user:", error.message);
    res.status(500).json({ message: "Unable to submit report" });
  }
};
