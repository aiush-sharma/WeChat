import { useEffect } from "react";
import toast from "react-hot-toast";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { playMessageSound } from "../lib/notificationSound";

import Sidebar from "../components/Sidebar";
import NoChatSelected from "../components/NoChatSelected";
import ChatContainer from "../components/ChatContainer";

const HomePage = () => {
  const { selectedUser, users, getRequests, getMessages } = useChatStore();
  const { authUser, socket } = useAuthStore();

  useEffect(() => {
    if (!socket) return undefined;

    const showIncomingMessage = (message) => {
      const senderId = String(message.senderId);
      if (
        authUser.mutedUsers?.some((id) => String(id) === senderId)
      ) {
        return;
      }
      const sender = users.find((user) => String(user._id) === senderId);
      const preview = message.text || (message.image ? "Sent an image" : "New message");
      playMessageSound(true);
      toast(`New message from ${sender?.fullName || "contact"}: ${preview}`, {
        duration: 5000,
      });
    };

    const showIncomingRequest = (request) => {
      getRequests();
      playMessageSound(true);
      toast(`New message request from ${request.sender.fullName}`, {
        duration: 5000,
      });
    };

    const showAcceptedRequest = ({ userId, fullName }) => {
      if (String(selectedUser?._id) === String(userId)) {
        getMessages(userId);
        toast.success(`${fullName} accepted your message request`);
      }
    };

    const showDeclinedRequest = ({ userId, fullName }) => {
      if (String(selectedUser?._id) === String(userId)) {
        getMessages(userId);
        toast(`${fullName} declined your message request`);
      }
    };

    socket.on("newMessage", showIncomingMessage);
    socket.on("newMessageRequest", showIncomingRequest);
    socket.on("messageRequestAccepted", showAcceptedRequest);
    socket.on("messageRequestDeclined", showDeclinedRequest);
    return () => {
      socket.off("newMessage", showIncomingMessage);
      socket.off("newMessageRequest", showIncomingRequest);
      socket.off("messageRequestAccepted", showAcceptedRequest);
      socket.off("messageRequestDeclined", showDeclinedRequest);
    };
  }, [authUser.mutedUsers, getMessages, getRequests, selectedUser, socket, users]);

  return (
    <div className="min-h-screen bg-[#fffaf6] px-3 pb-5 pt-20 sm:px-5">
      <div className="mx-auto flex max-w-7xl items-center justify-center">
        <div className="h-[calc(100vh-6.75rem)] w-full overflow-hidden rounded-[26px] border border-[#eee5de] bg-white shadow-[0_20px_60px_rgba(91,65,48,0.09)]">
          <div className="flex h-full overflow-hidden rounded-[26px]">
            <Sidebar />

            {!selectedUser ? <NoChatSelected /> : <ChatContainer />}
          </div>
        </div>
      </div>
    </div>
  );
};
export default HomePage;
