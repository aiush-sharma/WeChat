import { create } from "zustand";
import { axiosInstance } from "../lib/axios.js";
import { SOCKET_BASE_URL } from "../lib/serviceUrls.js";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { useCallStore } from "./useCallStore.js";

export const useAuthStore = create((set, get) => ({
  authUser: null,
  isSigningUp: false,
  isVerifyingSignupEmail: false,
  isResendingSignupCode: false,
  pendingVerificationEmail: null,
  isLoggingIn: false,
  isUpdatingProfile: false,
  isSavingGender: false,
  isCheckingAuth: true,
  onlineUsers: [],
  socket: null,

  checkAuth: async () => {
    try {
      const res = await axiosInstance.get("/auth/check");

      set({ authUser: res.data });
      get().connectSocket();
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error("Error in checkAuth:", error);
      }
      set({ authUser: null });
    } finally {
      set({ isCheckingAuth: false });
    }
  },

  signup: async (data) => {
    set({ isSigningUp: true });
    try {
      const res = await axiosInstance.post("/auth/signup", data);
      set({ pendingVerificationEmail: res.data.email });
      toast.success(res.data.message);
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to start signup");
    } finally {
      set({ isSigningUp: false });
    }
  },

  verifySignupEmail: async (otp) => {
    const email = get().pendingVerificationEmail;
    if (!email) {
      toast.error("Start signup before verifying your email");
      return false;
    }

    set({ isVerifyingSignupEmail: true });
    try {
      const res = await axiosInstance.post("/auth/signup/verify-email", {
        email,
        otp,
      });
      set({ authUser: res.data, pendingVerificationEmail: null });
      toast.success("Email verified and account created");
      get().connectSocket();
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to verify email");
      return false;
    } finally {
      set({ isVerifyingSignupEmail: false });
    }
  },

  resendSignupCode: async () => {
    const email = get().pendingVerificationEmail;
    if (!email) return false;

    set({ isResendingSignupCode: true });
    try {
      const res = await axiosInstance.post("/auth/signup/resend-verification", {
        email,
      });
      toast.success(res.data.message);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to resend the code");
      return false;
    } finally {
      set({ isResendingSignupCode: false });
    }
  },

  cancelSignupVerification: () => set({ pendingVerificationEmail: null }),

  login: async (data) => {
    set({ isLoggingIn: true });
    try {
      const res = await axiosInstance.post("/auth/login", data);
      set({ authUser: res.data });
      toast.success("Logged in successfully");

      get().connectSocket();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to log in");
    } finally {
      set({ isLoggingIn: false });
    }
  },

  logout: async () => {
    try {
      await axiosInstance.post("/auth/logout");
      set({ authUser: null });
      toast.success("Logged out successfully");
      get().disconnectSocket();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to log out");
    }
  },

  updateProfile: async (data) => {
    set({ isUpdatingProfile: true });
    try {
      const res = await axiosInstance.post("/auth/update-profile", data);
      set({ authUser: res.data });
      toast.success("Profile updated successfully");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to update profile");
    } finally {
      set({ isUpdatingProfile: false });
    }
  },

  setGender: async (gender) => {
    set({ isSavingGender: true });
    try {
      const res = await axiosInstance.post("/auth/update-gender", { gender });
      set({ authUser: res.data });
      toast.success("Saved! Meet your people.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to save your choice");
    } finally {
      set({ isSavingGender: false });
    }
  },

  connectSocket: () => {
    const { authUser } = get();
    if (!authUser || get().socket?.connected) return;

    const socket = io(SOCKET_BASE_URL, { withCredentials: true });
    socket.connect();

    set({ socket: socket });
    useCallStore.getState().subscribeToCallEvents(socket);

    socket.on("getOnlineUsers", (userIds) => {
      set({ onlineUsers: userIds });
    });
  },
  disconnectSocket: () => {
    useCallStore.getState().cleanupCallEvents();
    const socket = get().socket;
    if (socket) {
      socket.disconnect();
      set({ socket: null, onlineUsers: [] });
    }
  },
}));
