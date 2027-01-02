import mongoose from "mongoose";
import Post from "../models/post.model.js";
import MessageRequest from "../models/messageRequest.model.js";
import { User } from "../models/user.model.js";

const MAX_CAPTION_LENGTH = 500;
const MAX_IMAGE_DATA_URL_LENGTH = 4_500_000;
const MAX_VIDEO_DATA_URL_LENGTH = 8_000_000;

const isBlockedBetween = (userA, userB) => {
  const aBlockedB = (userA?.blockedUsers || []).some(
    (id) => String(id) === String(userB?._id),
  );
  const bBlockedA = (userB?.blockedUsers || []).some(
    (id) => String(id) === String(userA?._id),
  );
  return aBlockedB || bBlockedA;
};

const serializePost = (post, viewerId) => ({
  _id: post._id,
  author: post.author?._id
    ? {
        _id: post.author._id,
        name: post.author.name,
        fullName: post.author.name,
        profilePic: post.author.profilePic || "",
      }
    : post.author,
  mediaType: post.mediaType,
  mediaUrl: post.mediaUrl,
  caption: post.caption || "",
  likesCount: post.likes?.length || 0,
  isLiked: (post.likes || []).some((id) => String(id) === String(viewerId)),
  createdAt: post.createdAt,
});

export const getUserProfilePosts = async (req, res) => {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(400).json({ message: "Invalid user" });
    }

    const targetUser = await User.findById(userId)
      .select("name email profilePic bio gender createdAt blockedUsers")
      .lean();
    if (!targetUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const isSelf = String(targetUser._id) === String(req.user._id);
    if (!isSelf && isBlockedBetween(req.user, targetUser)) {
      return res.status(403).json({ message: "This profile is unavailable" });
    }

    const isConnected =
      isSelf ||
      Boolean(
        await MessageRequest.exists({
          status: "accepted",
          $or: [
            { senderId: req.user._id, receiverId: targetUser._id },
            { senderId: targetUser._id, receiverId: req.user._id },
          ],
        }),
      );

    const posts = await Post.find({ author: targetUser._id })
      .populate("author", "name profilePic")
      .sort({ createdAt: -1 })
      .lean();

    const serializedPosts = posts.map((post) => serializePost(post, req.user._id));
    const totalLikes = serializedPosts.reduce(
      (sum, post) => sum + (post.likesCount || 0),
      0,
    );

    return res.status(200).json({
      user: {
        _id: targetUser._id,
        name: targetUser.name,
        fullName: targetUser.name,
        email: isConnected ? targetUser.email : "",
        isConnected,
        profilePic: targetUser.profilePic || "",
        bio: targetUser.bio || "",
        gender: targetUser.gender || null,
        createdAt: targetUser.createdAt,
      },
      posts: serializedPosts,
      postCount: serializedPosts.length,
      totalLikes,
    });
  } catch (error) {
    console.error("Error in getUserProfilePosts:", error.message);
    return res.status(500).json({ message: "Unable to load profile posts" });
  }
};

export const createPost = async (req, res) => {
  try {
    const { mediaType, mediaUrl, caption = "" } = req.body ?? {};

    if (mediaType !== "image" && mediaType !== "video") {
      return res.status(400).json({ message: "Choose a photo or video to post" });
    }
    if (typeof mediaUrl !== "string" || !mediaUrl) {
      return res.status(400).json({ message: "Media file is required" });
    }

    const expectedPrefix = mediaType === "image" ? "data:image/" : "data:video/";
    if (!mediaUrl.startsWith(expectedPrefix)) {
      return res.status(400).json({
        message:
          mediaType === "image"
            ? "Upload a valid image file"
            : "Upload a valid video file",
      });
    }

    const maxLength =
      mediaType === "image" ? MAX_IMAGE_DATA_URL_LENGTH : MAX_VIDEO_DATA_URL_LENGTH;
    if (mediaUrl.length > maxLength) {
      return res.status(413).json({
        message:
          mediaType === "image"
            ? "Image is too large. Please choose a smaller photo."
            : "Video is too large. Keep videos under 5.5 MB.",
      });
    }

    if (typeof caption !== "string") {
      return res.status(400).json({ message: "Caption must be text" });
    }
    const trimmedCaption = caption.trim();
    if (trimmedCaption.length > MAX_CAPTION_LENGTH) {
      return res.status(400).json({
        message: `Caption must be ${MAX_CAPTION_LENGTH} characters or less`,
      });
    }

    const post = await Post.create({
      author: req.user._id,
      mediaType,
      mediaUrl,
      caption: trimmedCaption,
    });
    await post.populate("author", "name profilePic");

    return res.status(201).json(serializePost(post.toObject(), req.user._id));
  } catch (error) {
    console.error("Error in createPost:", error.message);
    return res.status(500).json({ message: "Unable to create post" });
  }
};

export const toggleLikePost = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid post" });
    }

    const post = await Post.findById(id).select("author likes");
    if (!post) {
      return res.status(404).json({ message: "Post not found" });
    }

    const isSelf = String(post.author) === String(req.user._id);
    if (!isSelf) {
      const author = await User.findById(post.author).select("blockedUsers").lean();
      if (!author || isBlockedBetween(req.user, author)) {
        return res.status(403).json({ message: "This post is unavailable" });
      }
    }

    const alreadyLiked = post.likes.some(
      (userId) => String(userId) === String(req.user._id),
    );
    const updated = await Post.findByIdAndUpdate(
      id,
      alreadyLiked
        ? { $pull: { likes: req.user._id } }
        : { $addToSet: { likes: req.user._id } },
      { new: true },
    )
      .select("likes")
      .lean();

    return res.status(200).json({
      _id: id,
      isLiked: !alreadyLiked,
      likesCount: updated?.likes?.length || 0,
    });
  } catch (error) {
    console.error("Error in toggleLikePost:", error.message);
    return res.status(500).json({ message: "Unable to update like" });
  }
};

export const deletePost = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ message: "Invalid post" });
    }

    const deleted = await Post.findOneAndDelete({
      _id: id,
      author: req.user._id,
    });
    if (!deleted) {
      return res.status(404).json({ message: "Post not found" });
    }

    return res.status(200).json({ message: "Post deleted", _id: id });
  } catch (error) {
    console.error("Error in deletePost:", error.message);
    return res.status(500).json({ message: "Unable to delete post" });
  }
};
