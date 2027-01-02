import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { Mic } from "lucide-react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

const formatDuration = (totalSeconds) => {
  const secs = Math.max(0, Math.round(totalSeconds || 0));
  const mins = Math.floor(secs / 60);
  const rem = secs % 60;
  return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
};

const ChatContainer = () => {
  const {
    messages,
    getMessages,
    isMessagesLoading,
    selectedUser,
    relationship,
    isOtherUserTyping,
    subscribeToMessages,
    unsubscribeFromMessages,
    respondToRequest,
    requests,
  } = useChatStore();
  const { authUser } = useAuthStore();
  const messageEndRef = useRef(null);

  useEffect(() => {
    getMessages(selectedUser._id);

    subscribeToMessages();

    return () => unsubscribeFromMessages();
  }, [selectedUser._id, getMessages, subscribeToMessages, unsubscribeFromMessages]);

  useEffect(() => {
    if (messageEndRef.current && messages) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  if (isMessagesLoading) {
    return (
      <div className="flex flex-1 flex-col overflow-auto bg-white">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-auto bg-white">
      <ChatHeader />

      <div className="flex-1 space-y-4 overflow-y-auto bg-[#fffdfb] p-4">
        {messages.map((message, index) => (
          <div
            key={message._id}
            className={`chat ${message.senderId === authUser._id ? "chat-end" : "chat-start"}`}
            ref={index === messages.length - 1 ? messageEndRef : null}
          >
            <div className="chat-image avatar">
              <Link
                to={
                  message.senderId === authUser._id
                    ? "/profile"
                    : `/users/${selectedUser._id}`
                }
                className="size-10 rounded-full border overflow-hidden hover:opacity-85 transition"
                title={
                  message.senderId === authUser._id
                    ? "View your profile"
                    : `View ${selectedUser.fullName}'s profile`
                }
              >
                <img
                  src={
                    message.senderId === authUser._id
                      ? authUser.profilePic || "/avatar.png"
                      : selectedUser.profilePic || "/avatar.png"
                  }
                  alt="profile pic"
                />
              </Link>
            </div>
            <div className="chat-header mb-1">
              <time className="text-xs opacity-50 ml-1">
                {formatMessageTime(message.createdAt)}
              </time>
            </div>
            <div
              className={`chat-bubble flex flex-col gap-1.5 ${
                message.senderId === authUser._id
                  ? "bg-primary text-primary-content"
                  : "bg-base-200 text-base-content"
              }`}
            >
              {message.image && (
                <img
                  src={message.image}
                  alt="Attachment"
                  className="sm:max-w-[200px] rounded-md"
                />
              )}
              {message.audio && (
                <div className="flex flex-col gap-1 min-w-[220px]">
                  <div className="flex items-center gap-1.5 text-[11px] opacity-80">
                    <Mic size={12} />
                    <span>Voice message</span>
                    {message.audioDuration > 0 && (
                      <span className="tabular-nums">
                        • {formatDuration(message.audioDuration)}
                      </span>
                    )}
                  </div>
                  <audio
                    controls
                    src={message.audio}
                    preload="metadata"
                    className="h-9 w-full max-w-[240px]"
                  />
                </div>
              )}
              {message.text && <p>{message.text}</p>}
            </div>
            {message.senderId === authUser._id && (
              <span
                className="chat-footer text-xs opacity-60"
                aria-label={message.deliveredAt ? "Delivered" : "Sent"}
              >
                {message.deliveredAt ? "✓✓" : "✓"}
              </span>
            )}
          </div>
        ))}
        {isOtherUserTyping && (
          <div className="text-sm text-base-content/60" aria-live="polite">
            {selectedUser.fullName} is typing…
          </div>
        )}
        {relationship.status !== "accepted" && (
          <div className="h-full min-h-40 flex flex-col items-center justify-center gap-3 text-center">
            {relationship.status === "new" && (
              <>
                <p className="text-base-content/70">
                  Send a message request to start this conversation.
                </p>
                <MessageInput />
              </>
            )}
            {relationship.status === "pending" &&
              relationship.direction === "incoming" && (
                <>
                  <p className="text-base-content/70">
                    {selectedUser.fullName} wants to message you.
                  </p>
                  <div className="flex gap-2">
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={
                        !requests.some(
                          (request) =>
                            String(request.sender._id) ===
                            String(selectedUser._id),
                        )
                      }
                      onClick={() =>
                        respondToRequest(
                          requests.find(
                            (request) =>
                              String(request.sender._id) ===
                              String(selectedUser._id),
                          ),
                          "accept",
                        )
                      }
                    >
                      Accept
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      disabled={
                        !requests.some(
                          (request) =>
                            String(request.sender._id) ===
                            String(selectedUser._id),
                        )
                      }
                      onClick={() =>
                        respondToRequest(
                          requests.find(
                            (request) =>
                              String(request.sender._id) ===
                              String(selectedUser._id),
                          ),
                          "decline",
                        )
                      }
                    >
                      Decline
                    </button>
                  </div>
                </>
              )}
            {relationship.status === "pending" &&
              relationship.direction === "outgoing" && (
                <p className="text-base-content/70">
                  Message request sent. You can chat when they accept.
                </p>
              )}
            {relationship.status === "declined" && (
              <p className="text-base-content/70">
                This message request was declined.
              </p>
            )}
            {relationship.status === "blocked" && (
              <p className="text-base-content/70">
                This conversation is unavailable.
              </p>
            )}
          </div>
        )}
      </div>

      {relationship.status === "accepted" && <MessageInput />}
    </div>
  );
};
export default ChatContainer;
