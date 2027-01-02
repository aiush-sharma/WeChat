import {
  Ban,
  Flag,
  MoreVertical,
  Phone,
  Volume2,
  VolumeX,
  Video,
  X,
} from "lucide-react";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore } from "../store/useCallStore";
import { useChatStore } from "../store/useChatStore";

const ChatHeader = () => {
  const {
    selectedUser,
    setSelectedUser,
    blockUser,
    setMuted,
    reportUser,
  } = useChatStore();
  const { onlineUsers, authUser } = useAuthStore();
  const { startCall, callStatus } = useCallStore();
  const isOnline = onlineUsers.includes(selectedUser._id);
  const canCall = isOnline && callStatus === "idle";
  const isMuted = authUser.mutedUsers?.some(
    (id) => String(id) === String(selectedUser._id),
  );

  return (
    <div className="p-2.5 border-b border-base-300">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="avatar">
            <div className="size-10 rounded-full relative">
              <img src={selectedUser.profilePic || "/avatar.png"} alt={selectedUser.fullName} />
            </div>
          </div>

          {/* User info */}
          <div>
            <h3 className="font-medium">{selectedUser.fullName}</h3>
            <p className="flex items-center gap-1.5 text-sm text-base-content/70">
              <span
                className={`size-2 rounded-full ${
                  isOnline ? "bg-green-500" : "bg-gray-400"
                }`}
              />
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square"
            disabled={!canCall}
            onClick={() => startCall(selectedUser, "audio")}
            title={
              !isOnline
                ? "User is offline"
                : callStatus !== "idle"
                  ? "Already in a call"
                  : "Start voice call"
            }
            aria-label="Start voice call"
          >
            <Phone size={18} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square"
            disabled={!canCall}
            onClick={() => startCall(selectedUser, "video")}
            title={
              !isOnline
                ? "User is offline"
                : callStatus !== "idle"
                  ? "Already in a call"
                  : "Start video call"
            }
            aria-label="Start video call"
          >
            <Video size={18} />
          </button>
          <div className="dropdown dropdown-end">
            <button
              type="button"
              tabIndex={0}
              className="btn btn-ghost btn-sm btn-square"
              aria-label="Conversation actions"
            >
              <MoreVertical size={18} />
            </button>
            <ul
              tabIndex={0}
              className="dropdown-content menu bg-base-100 rounded-box z-[1] w-48 p-2 shadow"
            >
              <li>
                <button onClick={() => setMuted(selectedUser, !isMuted)}>
                  {isMuted ? <Volume2 size={16} /> : <VolumeX size={16} />}
                  {isMuted ? "Unmute" : "Mute"}
                </button>
              </li>
              <li>
                <button onClick={() => reportUser(selectedUser)}>
                  <Flag size={16} />
                  Report
                </button>
              </li>
              <li>
                <button onClick={() => blockUser(selectedUser)}>
                  <Ban size={16} />
                  Block
                </button>
              </li>
            </ul>
          </div>
          <button
            className="btn btn-ghost btn-sm btn-square"
            aria-label="Close conversation"
            onClick={() => setSelectedUser(null)}
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
export default ChatHeader;
