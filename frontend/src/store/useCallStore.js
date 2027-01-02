import { create } from "zustand";
import toast from "react-hot-toast";
import { startRingSound, stopRingSound } from "../lib/callSound";

const RING_TIMEOUT_MS = 45_000;

const buildIceServers = () => {
  const servers = [
    {
      urls: [
        "stun:stun.l.google.com:19302",
        "stun:stun1.l.google.com:19302",
      ],
    },
  ];

  const turnUrl = import.meta.env.VITE_TURN_URL?.trim();
  if (turnUrl) {
    const turnConfig = { urls: turnUrl.split(",").map((u) => u.trim()).filter(Boolean) };
    if (import.meta.env.VITE_TURN_USERNAME) {
      turnConfig.username = import.meta.env.VITE_TURN_USERNAME;
    }
    if (import.meta.env.VITE_TURN_CREDENTIAL) {
      turnConfig.credential = import.meta.env.VITE_TURN_CREDENTIAL;
    }
    servers.push(turnConfig);
  }

  return servers;
};

const createCallId = () =>
  globalThis.crypto?.randomUUID?.() ||
  `call-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;

const getMediaErrorMessage = (error, callType) => {
  if (!navigator.mediaDevices?.getUserMedia) {
    return "Your browser does not support camera/microphone calls on this connection";
  }
  const name = error?.name;
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return callType === "video"
      ? "Allow camera and microphone permissions to start a video call"
      : "Allow microphone permission to start a voice call";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return callType === "video"
      ? "No camera or microphone was found"
      : "No microphone was found";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "Camera or microphone is already in use by another app";
  }
  return "Unable to access camera or microphone";
};

const stopStream = (stream) => {
  stream?.getTracks().forEach((track) => track.stop());
};

// Module-level mutable handles so WebRTC objects stay out of React diffs.
let peerConnection = null;
let pendingOffer = null;
let pendingIceCandidates = [];
let boundSocket = null;
let boundHandlers = null;
let ringTimer = null;
let durationTimer = null;

const clearTimers = () => {
  if (ringTimer) {
    clearTimeout(ringTimer);
    ringTimer = null;
  }
  if (durationTimer) {
    clearInterval(durationTimer);
    durationTimer = null;
  }
};

export const useCallStore = create((set, get) => {
  const startDurationTimer = () => {
    if (durationTimer) return;
    durationTimer = setInterval(() => {
      set((state) => ({ callDuration: state.callDuration + 1 }));
    }, 1000);
  };

  const resetCall = () => {
    stopRingSound();
    clearTimers();
    const { localStream, remoteStream } = get();
    stopStream(localStream);
    stopStream(remoteStream);

    if (peerConnection) {
      peerConnection.onicecandidate = null;
      peerConnection.ontrack = null;
      peerConnection.onconnectionstatechange = null;
      peerConnection.oniceconnectionstatechange = null;
      peerConnection.close();
      peerConnection = null;
    }

    pendingOffer = null;
    pendingIceCandidates = [];

    set({
      callStatus: "idle",
      callType: "video",
      callId: null,
      peerUser: null,
      localStream: null,
      remoteStream: null,
      isMicMuted: false,
      isCameraOff: false,
      callDuration: 0,
    });
  };

  const flushIceCandidates = async () => {
    if (!peerConnection || !peerConnection.remoteDescription) return;
    const queued = pendingIceCandidates;
    pendingIceCandidates = [];
    for (const candidate of queued) {
      try {
        await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (error) {
        console.warn("Failed to add queued ICE candidate:", error.message);
      }
    }
  };

  const setupPeerConnection = (socket, peerId, callId, localStream) => {
    const pc = new RTCPeerConnection({ iceServers: buildIceServers() });
    const remoteStream = new MediaStream();
    set({ remoteStream });

    localStream.getTracks().forEach((track) => {
      pc.addTrack(track, localStream);
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && socket?.connected) {
        socket.emit("call:ice-candidate", {
          to: peerId,
          callId,
          candidate: event.candidate.toJSON(),
        });
      }
    };

    pc.ontrack = (event) => {
      if (event.streams && event.streams[0]) {
        set({ remoteStream: event.streams[0] });
      } else {
        remoteStream.addTrack(event.track);
        set({ remoteStream: new MediaStream(remoteStream.getTracks()) });
      }
    };

    const handleConnected = () => {
      if (get().callId !== callId) return;
      if (get().callStatus !== "connected") {
        stopRingSound();
        if (ringTimer) {
          clearTimeout(ringTimer);
          ringTimer = null;
        }
        set({ callStatus: "connected" });
        startDurationTimer();
      }
    };

    pc.onconnectionstatechange = () => {
      if (peerConnection !== pc) return;
      if (pc.connectionState === "connected") {
        handleConnected();
      } else if (pc.connectionState === "failed") {
        toast.error("Call connection failed. Try again.");
        const activeSocket = boundSocket;
        if (activeSocket?.connected) {
          activeSocket.emit("call:end", { to: peerId, callId });
        }
        resetCall();
      }
    };

    pc.oniceconnectionstatechange = () => {
      if (peerConnection !== pc) return;
      if (
        pc.iceConnectionState === "connected" ||
        pc.iceConnectionState === "completed"
      ) {
        handleConnected();
      }
    };

    peerConnection = pc;
    return pc;
  };

  const requestMediaStream = async (callType) => {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error("getUserMedia unavailable");
    }
    return navigator.mediaDevices.getUserMedia({
      audio: true,
      video: callType === "video" ? { facingMode: "user" } : false,
    });
  };

  return {
    callStatus: "idle",
    callType: "video",
    callId: null,
    peerUser: null,
    localStream: null,
    remoteStream: null,
    isMicMuted: false,
    isCameraOff: false,
    callDuration: 0,

    startCall: async (targetUser, callType = "video") => {
      const socket = boundSocket;
      if (!targetUser?._id) return;
      if (!socket?.connected) {
        toast.error("Not connected to the server. Please try again.");
        return;
      }
      if (get().callStatus !== "idle") {
        toast.error("You are already in a call");
        return;
      }

      const callId = createCallId();
      const peerId = String(targetUser._id);
      let localStream;

      try {
        localStream = await requestMediaStream(callType);
      } catch (error) {
        toast.error(getMediaErrorMessage(error, callType));
        return;
      }

      set({
        callStatus: "calling",
        callType,
        callId,
        peerUser: {
          _id: peerId,
          fullName: targetUser.fullName || targetUser.name || "User",
          profilePic: targetUser.profilePic || "",
        },
        localStream,
        isMicMuted: false,
        isCameraOff: callType !== "video",
        callDuration: 0,
      });
      startRingSound("outgoing");

      try {
        const pc = setupPeerConnection(socket, peerId, callId, localStream);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        socket.emit("call:offer", {
          to: peerId,
          callId,
          offer: pc.localDescription,
          callType,
        });

        ringTimer = setTimeout(() => {
          if (get().callId === callId && get().callStatus === "calling") {
            toast("No answer");
            socket.emit("call:end", { to: peerId, callId });
            resetCall();
          }
        }, RING_TIMEOUT_MS);
      } catch (error) {
        console.error("Failed to start call:", error);
        toast.error("Unable to start the call");
        resetCall();
      }
    },

    acceptCall: async () => {
      const socket = boundSocket;
      const { callStatus, callId, peerUser, callType } = get();
      if (callStatus !== "incoming" || !callId || !peerUser?._id || !pendingOffer) {
        return;
      }
      if (!socket?.connected) {
        toast.error("Connection lost");
        resetCall();
        return;
      }

      let localStream;
      try {
        localStream = await requestMediaStream(callType);
      } catch (error) {
        if (get().callId === callId && get().callStatus === "incoming") {
          toast.error(getMediaErrorMessage(error, callType));
          socket.emit("call:reject", { to: peerUser._id, callId, reason: "declined" });
          resetCall();
        }
        return;
      }

      if (get().callId !== callId || get().callStatus !== "incoming") {
        stopStream(localStream);
        return;
      }

      stopRingSound();
      set({
        callStatus: "connecting",
        localStream,
        isMicMuted: false,
        isCameraOff: callType !== "video",
      });

      try {
        const pc = setupPeerConnection(socket, peerUser._id, callId, localStream);
        await pc.setRemoteDescription(new RTCSessionDescription(pendingOffer));
        pendingOffer = null;
        await flushIceCandidates();

        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);

        socket.emit("call:answer", {
          to: peerUser._id,
          callId,
          answer: pc.localDescription,
        });
      } catch (error) {
        console.error("Failed to accept call:", error);
        toast.error("Unable to connect the call");
        socket.emit("call:end", { to: peerUser._id, callId });
        resetCall();
      }
    },

    declineCall: () => {
      const socket = boundSocket;
      const { callId, peerUser, callStatus } = get();
      if (callStatus === "incoming" && callId && peerUser?._id && socket?.connected) {
        socket.emit("call:reject", { to: peerUser._id, callId, reason: "declined" });
      }
      resetCall();
    },

    endCall: () => {
      const socket = boundSocket;
      const { callId, peerUser, callStatus } = get();
      if (callStatus !== "idle" && callId && peerUser?._id && socket?.connected) {
        socket.emit("call:end", { to: peerUser._id, callId });
      }
      resetCall();
    },

    toggleMute: () => {
      const { localStream, isMicMuted } = get();
      const nextMuted = !isMicMuted;
      localStream?.getAudioTracks().forEach((track) => {
        track.enabled = !nextMuted;
      });
      set({ isMicMuted: nextMuted });
    },

    toggleCamera: () => {
      const { localStream, isCameraOff, callType } = get();
      if (callType !== "video") return;
      const nextOff = !isCameraOff;
      localStream?.getVideoTracks().forEach((track) => {
        track.enabled = !nextOff;
      });
      set({ isCameraOff: nextOff });
    },

    subscribeToCallEvents: (socket) => {
      if (!socket) return;
      if (boundSocket === socket) return;
      get().cleanupCallEvents();

      const handleIncoming = ({ from, caller, callId, offer, callType }) => {
        if (!from || !callId || !offer) return;
        if (get().callStatus !== "idle") {
          socket.emit("call:reject", { to: from, callId, reason: "busy" });
          return;
        }

        pendingOffer = offer;
        pendingIceCandidates = [];
        set({
          callStatus: "incoming",
          callType: callType === "audio" ? "audio" : "video",
          callId,
          peerUser: {
            _id: String(from),
            fullName: caller?.fullName || caller?.name || "Someone",
            profilePic: caller?.profilePic || "",
          },
          callDuration: 0,
        });
        startRingSound("incoming");
      };

      const handleAnswered = async ({ callId, answer }) => {
        if (get().callId !== callId || !peerConnection || !answer) return;
        stopRingSound();
        if (ringTimer) {
          clearTimeout(ringTimer);
          ringTimer = null;
        }
        set({ callStatus: "connecting" });
        try {
          await peerConnection.setRemoteDescription(new RTCSessionDescription(answer));
          await flushIceCandidates();
        } catch (error) {
          console.error("Failed to apply remote answer:", error);
          toast.error("Unable to connect the call");
          const peerId = get().peerUser?._id;
          if (peerId && socket.connected) {
            socket.emit("call:end", { to: peerId, callId });
          }
          resetCall();
        }
      };

      const handleIceCandidate = async ({ callId, candidate }) => {
        if (get().callId !== callId || !candidate) return;
        if (!peerConnection || !peerConnection.remoteDescription) {
          pendingIceCandidates.push(candidate);
          return;
        }
        try {
          await peerConnection.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (error) {
          console.warn("Failed to add ICE candidate:", error.message);
        }
      };

      const handleRejected = ({ callId, reason }) => {
        if (get().callId !== callId) return;
        toast(reason === "busy" ? "User is busy on another call" : "Call declined");
        resetCall();
      };

      const handleEnded = ({ callId, reason }) => {
        if (get().callId !== callId) return;
        if (reason === "disconnected") {
          toast("Call ended (user disconnected)");
        } else if (get().callStatus === "connected") {
          toast("Call ended");
        }
        resetCall();
      };

      const handleUnavailable = ({ callId, reason }) => {
        if (get().callId !== callId) return;
        const message =
          reason === "offline"
            ? "User is offline"
            : reason === "blocked"
              ? "Cannot call this user"
              : "Unable to place call";
        toast.error(message);
        resetCall();
      };

      socket.on("call:incoming", handleIncoming);
      socket.on("call:answered", handleAnswered);
      socket.on("call:ice-candidate", handleIceCandidate);
      socket.on("call:rejected", handleRejected);
      socket.on("call:ended", handleEnded);
      socket.on("call:unavailable", handleUnavailable);

      boundSocket = socket;
      boundHandlers = {
        handleIncoming,
        handleAnswered,
        handleIceCandidate,
        handleRejected,
        handleEnded,
        handleUnavailable,
      };
    },

    cleanupCallEvents: () => {
      if (boundSocket && boundHandlers) {
        boundSocket.off("call:incoming", boundHandlers.handleIncoming);
        boundSocket.off("call:answered", boundHandlers.handleAnswered);
        boundSocket.off("call:ice-candidate", boundHandlers.handleIceCandidate);
        boundSocket.off("call:rejected", boundHandlers.handleRejected);
        boundSocket.off("call:ended", boundHandlers.handleEnded);
        boundSocket.off("call:unavailable", boundHandlers.handleUnavailable);
      }
      boundSocket = null;
      boundHandlers = null;
      resetCall();
    },
  };
});
