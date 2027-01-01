import { useChatStore } from "../store/useChatStore";
import { useEffect, useRef } from "react";

import ChatHeader from "./ChatHeader";
import MessageInput from "./MessageInput";
import MessageSkeleton from "./skeletons/MessageSkeleton";
import { useAuthStore } from "../store/useAuthStore";
import { formatMessageTime } from "../lib/utils";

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
      <div className="flex-1 flex flex-col overflow-auto">
        <ChatHeader />
        <MessageSkeleton />
        <MessageInput />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-auto">
      <ChatHeader />

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message._id}
            className={`chat ${message.senderId === authUser._id ? "chat-end" : "chat-start"}`}
            ref={messageEndRef}
          >
            <div className=" chat-image avatar">
              <div className="size-10 rounded-full border">
                <img
                  src={
                    message.senderId === authUser._id
                      ? authUser.profilePic || "/avatar.png"
                      : selectedUser.profilePic || "/avatar.png"
                  }
                  alt="profile pic"
                />
              </div>
            </div>
            <div className="chat-header mb-1">
              <time className="text-xs opacity-50 ml-1">
                {formatMessageTime(message.createdAt)}
              </time>
            </div>
            <div className="chat-bubble flex flex-col">
              {message.image && (
                <img
                  src={message.image}
                  alt="Attachment"
                  className="sm:max-w-[200px] rounded-md mb-2"
                />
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
