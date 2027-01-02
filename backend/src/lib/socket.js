import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { Server } from "socket.io";
import { User } from "../models/user.model.js";

export let io;

const userSocketMap = new Map();
const activeCalls = new Map();
const pendingIceByCallId = new Map();
const MAX_PENDING_ICE_CANDIDATES = 50;

const normalizeOrigin = (value) => value.trim().replace(/\/+$/, "");

export const getAllowedOrigins = () => {
  const origins = (process.env.CLIENT_URL || "")
    .split(",")
    .map(normalizeOrigin)
    .filter(Boolean);

  if (origins.length === 0) {
    origins.push("http://localhost:5173");
  }

  if (process.env.NODE_ENV !== "production") {
    for (const devOrigin of ["http://localhost:5173", "http://127.0.0.1:5173"]) {
      if (!origins.includes(devOrigin)) {
        origins.push(devOrigin);
      }
    }
  }

  return origins;
};

export const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true);
    const allowed = getAllowedOrigins().includes(normalizeOrigin(origin));
    callback(null, allowed);
  },
  credentials: true,
};

const clearCallForPair = (callId, userA, userB) => {
  pendingIceByCallId.delete(callId);
  if (userA && activeCalls.get(userA)?.callId === callId) {
    activeCalls.delete(userA);
  }
  if (userB && activeCalls.get(userB)?.callId === callId) {
    activeCalls.delete(userB);
  }
};

const isActiveCallPeer = (userId, peerId, callId) => {
  const entry = activeCalls.get(userId);
  return Boolean(entry && entry.peerId === peerId && entry.callId === callId);
};

const MAX_SDP_LENGTH = 25_000;
const MAX_CANDIDATE_LENGTH = 2_048;

const isValidSessionDescription = (value, expectedType) =>
  Boolean(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      value.type === expectedType &&
      typeof value.sdp === "string" &&
      value.sdp.length > 0 &&
      value.sdp.length <= MAX_SDP_LENGTH,
  );

const isValidIceCandidate = (value) =>
  Boolean(
    value &&
      typeof value === "object" &&
      !Array.isArray(value) &&
      typeof value.candidate === "string" &&
      value.candidate.length <= MAX_CANDIDATE_LENGTH,
  );

export const initializeSocket = (server) => {
  io = new Server(server, {
    cors: corsOptions,
  });

  io.use((socket, next) => {
    const cookieHeader = socket.handshake.headers.cookie;
    const token = cookieHeader
      ?.split(";")
      .map((cookie) => cookie.trim())
      .find((cookie) => cookie.startsWith("jwt="))
      ?.slice(4);

    if (!token) {
      return next(new Error("Unauthorized"));
    }

    try {
      const decoded = jwt.verify(decodeURIComponent(token), process.env.JWT_SECRET);
      if (typeof decoded === "string" || !decoded.userId) {
        return next(new Error("Unauthorized"));
      }

      socket.data.userId = String(decoded.userId);
      next();
    } catch {
      next(new Error("Unauthorized"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.data.userId;
    userSocketMap.set(userId, socket.id);
    io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));

    socket.on("typing", ({ receiverId, isTyping } = {}) => {
      if (typeof receiverId !== "string" || typeof isTyping !== "boolean") return;
      const receiverSocketId = getReceiverSocketId(receiverId);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("typing", { senderId: userId, isTyping });
      }
    });

    socket.on("call:offer", async ({ to, callId, offer, callType } = {}) => {
      if (
        typeof to !== "string" ||
        typeof callId !== "string" ||
        !callId ||
        callId.length > 100 ||
        !isValidSessionDescription(offer, "offer") ||
        !mongoose.isValidObjectId(to) ||
        to === userId
      ) {
        socket.emit("call:unavailable", { to, callId, reason: "invalid" });
        return;
      }

      const normalizedCallType = callType === "audio" ? "audio" : "video";
      const receiverSocketId = getReceiverSocketId(to);
      if (!receiverSocketId) {
        socket.emit("call:unavailable", { to, callId, reason: "offline" });
        return;
      }

      if (activeCalls.has(userId) || activeCalls.has(to)) {
        socket.emit("call:rejected", { from: to, callId, reason: "busy" });
        return;
      }

      // Reserve the call synchronously before async DB checks to prevent races
      // and buffer early caller ICE candidates until call:incoming is sent.
      activeCalls.set(userId, { peerId: to, callId, status: "pending" });
      activeCalls.set(to, { peerId: userId, callId, status: "pending" });
      pendingIceByCallId.set(callId, []);

      try {
        const [caller, receiver] = await Promise.all([
          User.findById(userId).select("name profilePic blockedUsers").lean(),
          User.findById(to).select("blockedUsers").lean(),
        ]);

        // Abort if either party cancelled or disconnected during the DB lookup.
        if (!isActiveCallPeer(userId, to, callId)) {
          pendingIceByCallId.delete(callId);
          return;
        }

        if (!caller || !receiver) {
          clearCallForPair(callId, userId, to);
          socket.emit("call:unavailable", { to, callId, reason: "offline" });
          return;
        }

        const callerBlockedReceiver = (caller.blockedUsers || []).some(
          (id) => String(id) === to,
        );
        const receiverBlockedCaller = (receiver.blockedUsers || []).some(
          (id) => String(id) === userId,
        );
        if (callerBlockedReceiver || receiverBlockedCaller) {
          clearCallForPair(callId, userId, to);
          socket.emit("call:unavailable", { to, callId, reason: "blocked" });
          return;
        }

        const latestReceiverSocketId = getReceiverSocketId(to);
        if (!latestReceiverSocketId) {
          clearCallForPair(callId, userId, to);
          socket.emit("call:unavailable", { to, callId, reason: "offline" });
          return;
        }

        activeCalls.set(userId, { peerId: to, callId, status: "active" });
        activeCalls.set(to, { peerId: userId, callId, status: "active" });

        io.to(latestReceiverSocketId).emit("call:incoming", {
          from: userId,
          caller: {
            _id: String(caller._id),
            name: caller.name,
            fullName: caller.name,
            profilePic: caller.profilePic || "",
          },
          callId,
          offer,
          callType: normalizedCallType,
        });

        const queuedCandidates = pendingIceByCallId.get(callId) || [];
        pendingIceByCallId.delete(callId);
        for (const item of queuedCandidates) {
          io.to(latestReceiverSocketId).emit("call:ice-candidate", item);
        }
      } catch (error) {
        console.error("Error initiating call:", error.message);
        clearCallForPair(callId, userId, to);
        socket.emit("call:unavailable", { to, callId, reason: "error" });
      }
    });

    socket.on("call:answer", ({ to, callId, answer } = {}) => {
      if (
        typeof to !== "string" ||
        typeof callId !== "string" ||
        !isValidSessionDescription(answer, "answer")
      ) {
        return;
      }
      if (!isActiveCallPeer(userId, to, callId)) return;

      const receiverSocketId = getReceiverSocketId(to);
      if (!receiverSocketId) {
        clearCallForPair(callId, userId, to);
        socket.emit("call:ended", { from: to, callId, reason: "disconnected" });
        return;
      }
      io.to(receiverSocketId).emit("call:answered", {
        from: userId,
        callId,
        answer,
      });
    });

    socket.on("call:ice-candidate", ({ to, callId, candidate } = {}) => {
      if (
        typeof to !== "string" ||
        typeof callId !== "string" ||
        !isValidIceCandidate(candidate)
      ) {
        return;
      }
      if (!isActiveCallPeer(userId, to, callId)) return;

      const entry = activeCalls.get(userId);
      if (entry?.status === "pending") {
        const queue = pendingIceByCallId.get(callId);
        if (queue && queue.length < MAX_PENDING_ICE_CANDIDATES) {
          queue.push({ from: userId, callId, candidate });
        }
        return;
      }

      const receiverSocketId = getReceiverSocketId(to);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("call:ice-candidate", {
          from: userId,
          callId,
          candidate,
        });
      }
    });

    socket.on("call:reject", ({ to, callId, reason } = {}) => {
      if (typeof to !== "string" || typeof callId !== "string") return;
      if (!isActiveCallPeer(userId, to, callId)) return;

      clearCallForPair(callId, userId, to);
      const receiverSocketId = getReceiverSocketId(to);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("call:rejected", {
          from: userId,
          callId,
          reason: reason === "busy" ? "busy" : "declined",
        });
      }
    });

    socket.on("call:end", ({ to, callId } = {}) => {
      if (typeof to !== "string" || typeof callId !== "string") return;
      if (!isActiveCallPeer(userId, to, callId)) return;

      clearCallForPair(callId, userId, to);
      const receiverSocketId = getReceiverSocketId(to);
      if (receiverSocketId) {
        io.to(receiverSocketId).emit("call:ended", {
          from: userId,
          callId,
          reason: "hangup",
        });
      }
    });

    socket.on("disconnect", () => {
      if (userSocketMap.get(userId) === socket.id) {
        userSocketMap.delete(userId);

        const active = activeCalls.get(userId);
        if (active) {
          clearCallForPair(active.callId, userId, active.peerId);
          const peerSocketId = getReceiverSocketId(active.peerId);
          if (peerSocketId) {
            io.to(peerSocketId).emit("call:ended", {
              from: userId,
              callId: active.callId,
              reason: "disconnected",
            });
          }
        }
      }
      io.emit("getOnlineUsers", Array.from(userSocketMap.keys()));
    });
  });

  return io;
};

export const getReceiverSocketId = (receiverId) =>
  userSocketMap.get(String(receiverId));
