import { create } from "zustand";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { useAuthStore } from "./useAuthStore";

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || fallback;

export const useChatStore = create((set, get) => ({
  messages: [],
  users: [],
  requests: [],
  relationship: { status: "new" },
  selectedUser: null,
  isUsersLoading: false,
  isMessagesLoading: false,

  getUsers: async () => {
    set({ isUsersLoading: true });
    try {
      const res = await axiosInstance.get("/messages/users");
      set({ users: res.data });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to load contacts"));
    } finally {
      set({ isUsersLoading: false });
    }
  },

  getRequests: async () => {
    try {
      const res = await axiosInstance.get("/messages/requests");
      set({ requests: res.data });
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to load message requests"));
    }
  },

  getMessages: async (userId) => {
    set({
      isMessagesLoading: true,
      messages: [],
      relationship: { status: "new" },
    });
    try {
      const res = await axiosInstance.get(`/messages/${userId}`);
      if (String(get().selectedUser?._id) === String(userId)) {
        set({
          messages: res.data.messages,
          relationship: res.data.relationship,
        });
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to load messages"));
    } finally {
      set({ isMessagesLoading: false });
    }
  },

  sendMessage: async (messageData) => {
    const { selectedUser } = get();
    if (!selectedUser) return false;
    try {
      const res = await axiosInstance.post(
        `/messages/send/${selectedUser._id}`,
        messageData,
      );
      if (res.status === 202 || res.data.requestPending) {
        toast("Message request sent. You can chat after it is accepted.");
        set({ relationship: { status: "pending", direction: "outgoing" } });
        return { requestPending: true };
      }
      set((state) => {
        const alreadyExists = state.messages.some(
          (item) => String(item._id) === String(res.data._id),
        );
        return alreadyExists
          ? state
          : { messages: [...state.messages, res.data] };
      });
      return { message: res.data };
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to send message"));
      return false;
    }
  },

  respondToRequest: async (request, action) => {
    if (!request) {
      toast.error("Message request is not available");
      return;
    }
    try {
      await axiosInstance.post(`/messages/requests/${request._id}/respond`, {
        action,
      });
      set((state) => ({
        requests: state.requests.filter((item) => item._id !== request._id),
      }));
      if (action === "accept") {
        const user = request.sender;
        set({ selectedUser: user });
        await get().getMessages(user._id);
      } else if (String(get().selectedUser?._id) === String(request.sender._id)) {
        await get().getMessages(request.sender._id);
      }
      toast.success(
        action === "accept" ? "Message request accepted" : "Message request declined",
      );
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update message request"));
    }
  },

  blockUser: async (user) => {
    try {
      await axiosInstance.post(`/messages/users/${user._id}/block`);
      const blockedUsers = [
        ...(useAuthStore.getState().authUser?.blockedUsers || []),
        user._id,
      ];
      useAuthStore.setState((state) => ({
        authUser: { ...state.authUser, blockedUsers },
      }));
      set((state) => ({
        users: state.users.filter((item) => item._id !== user._id),
        requests: state.requests.filter(
          (item) => String(item.sender._id) !== String(user._id),
        ),
        selectedUser:
          String(state.selectedUser?._id) === String(user._id)
            ? null
            : state.selectedUser,
      }));
      toast.success(`${user.fullName} has been blocked`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to block this person"));
    }
  },

  setMuted: async (user, muted) => {
    try {
      await axiosInstance.post(`/messages/users/${user._id}/mute`, { muted });
      const current = useAuthStore.getState().authUser;
      const mutedUsers = current.mutedUsers || [];
      useAuthStore.setState({
        authUser: {
          ...current,
          mutedUsers: muted
            ? [...mutedUsers, user._id]
            : mutedUsers.filter((id) => String(id) !== String(user._id)),
        },
      });
      toast.success(muted ? "Notifications muted" : "Notifications unmuted");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update notifications"));
    }
  },

  setNickname: async (user, nickname) => {
    try {
      const res = await axiosInstance.post(`/messages/users/${user._id}/nickname`, {
        nickname,
      });
      const current = useAuthStore.getState().authUser;
      useAuthStore.setState({
        authUser: {
          ...current,
          nicknames: res.data.nicknames,
        },
      });
      toast.success(
        res.data.nickname
          ? `Nickname set to "${res.data.nickname}"`
          : "Nickname removed",
      );
      return true;
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to update nickname"));
      return false;
    }
  },

  reportUser: async (user) => {
    try {
      await axiosInstance.post(`/messages/users/${user._id}/report`, {});
      toast.success("Report submitted");
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to submit report"));
    }
  },

  subscribeToMessages: () => {
    const selectedUser = get().selectedUser;
    const socket = useAuthStore.getState().socket;
    if (!selectedUser || !socket) return;

    // Prevent duplicate listeners when switching chats or under StrictMode.
    get().unsubscribeFromMessages();

    const handleNewMessage = (newMessage) => {
      if (String(newMessage.senderId) !== String(selectedUser._id)) return;
      set((state) => {
        const alreadyExists = state.messages.some(
          (item) => String(item._id) === String(newMessage._id),
        );
        return alreadyExists
          ? state
          : { messages: [...state.messages, newMessage] };
      });
    };
    const handleTyping = ({ senderId, isTyping }) => {
      if (String(senderId) === String(selectedUser._id)) {
        set({ isOtherUserTyping: isTyping });
      }
    };

    socket.on("newMessage", handleNewMessage);
    socket.on("typing", handleTyping);
    set({ socketHandlers: { socket, handleNewMessage, handleTyping } });
  },

  unsubscribeFromMessages: () => {
    const currentSocket = useAuthStore.getState().socket;
    const { socketHandlers } = get();
    const targetSocket = socketHandlers?.socket || currentSocket;
    if (socketHandlers && targetSocket) {
      targetSocket.off("newMessage", socketHandlers.handleNewMessage);
      targetSocket.off("typing", socketHandlers.handleTyping);
    }
    set({ socketHandlers: null, isOtherUserTyping: false });
  },

  isOtherUserTyping: false,
  socketHandlers: null,
  setSelectedUser: (selectedUser) =>
    set({
      selectedUser,
      messages: [],
      relationship: { status: "new" },
      isOtherUserTyping: false,
    }),
}));
