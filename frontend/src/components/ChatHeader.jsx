import { useState } from "react";
import {
  Ban,
  Flag,
  MoreVertical,
  Pencil,
  Phone,
  Volume2,
  VolumeX,
  Video,
  X,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../store/useAuthStore";
import { useCallStore } from "../store/useCallStore";
import { useChatStore } from "../store/useChatStore";
import { getUserNickname } from "../lib/utils";

const MAX_NICKNAME_LENGTH = 32;

const ChatHeader = () => {
  const {
    selectedUser,
    setSelectedUser,
    blockUser,
    setMuted,
    setNickname,
    reportUser,
  } = useChatStore();
  const { onlineUsers, authUser } = useAuthStore();
  const { startCall, callStatus } = useCallStore();
  const [isNicknameOpen, setIsNicknameOpen] = useState(false);
  const [nicknameInput, setNicknameInput] = useState("");
  const [isSavingNickname, setIsSavingNickname] = useState(false);

  const isOnline = onlineUsers.includes(selectedUser._id);
  const canCall = isOnline && callStatus === "idle";
  const isMuted = authUser.mutedUsers?.some(
    (id) => String(id) === String(selectedUser._id),
  );
  const nickname = getUserNickname(selectedUser._id, authUser);
  const displayName = nickname || selectedUser.fullName;

  const openNicknameModal = () => {
    setNicknameInput(nickname);
    setIsNicknameOpen(true);
  };

  const handleNicknameSubmit = async (e) => {
    e.preventDefault();
    if (isSavingNickname) return;
    setIsSavingNickname(true);
    try {
      const ok = await setNickname(selectedUser, nicknameInput.trim());
      if (ok) setIsNicknameOpen(false);
    } finally {
      setIsSavingNickname(false);
    }
  };

  const handleClearNickname = async () => {
    if (isSavingNickname) return;
    setIsSavingNickname(true);
    try {
      const ok = await setNickname(selectedUser, "");
      if (ok) setIsNicknameOpen(false);
    } finally {
      setIsSavingNickname(false);
    }
  };

  return (
    <div className="border-b border-[#eee5de] bg-white p-3">
      <div className="flex items-center justify-between">
        <Link
          to={`/users/${selectedUser._id}`}
          className="flex items-center gap-3 rounded-xl pr-2 transition hover:opacity-85"
          title={`View ${selectedUser.fullName}'s profile`}
        >
          {/* Avatar */}
          <div className="avatar">
            <div className="size-10 rounded-full relative">
              <img src={selectedUser.profilePic || "/avatar.png"} alt={selectedUser.fullName} />
            </div>
          </div>

          {/* User info */}
          <div>
            <h3 className="flex items-center gap-1.5 font-bold text-[#292521] hover:underline">
              <span>{displayName}</span>
              {nickname && (
                <span className="text-xs font-normal text-base-content/50">
                  ({selectedUser.fullName})
                </span>
              )}
            </h3>
            <p className="flex items-center gap-1.5 text-sm text-[#766d66]">
              <span
                className={`size-2 rounded-full ${
                  isOnline ? "bg-green-500" : "bg-gray-400"
                }`}
              />
              {isOnline ? "Online" : "Offline"}
            </p>
          </div>
        </Link>

        <div className="flex items-center gap-1">
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square"
            disabled={!canCall}
            onClick={() =>
              startCall(
                { ...selectedUser, fullName: displayName },
                "audio",
              )
            }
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
            onClick={() =>
              startCall(
                { ...selectedUser, fullName: displayName },
                "video",
              )
            }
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
                <button onClick={openNicknameModal}>
                  <Pencil size={16} />
                  {nickname ? "Edit Nickname" : "Set Nickname"}
                </button>
              </li>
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

      {isNicknameOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Set nickname"
          onClick={() => setIsNicknameOpen(false)}
        >
          <div
            className="w-full max-w-sm space-y-4 rounded-2xl border border-[#eee5de] bg-[#fffaf6] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h4 className="font-semibold">Nickname for {selectedUser.fullName}</h4>
              <button
                type="button"
                className="btn btn-ghost btn-xs btn-square"
                onClick={() => setIsNicknameOpen(false)}
                aria-label="Close nickname dialog"
              >
                <X size={16} />
              </button>
            </div>
            <form onSubmit={handleNicknameSubmit} className="space-y-3">
              <div>
                <input
                  type="text"
                  maxLength={MAX_NICKNAME_LENGTH}
                  value={nicknameInput}
                  onChange={(e) => setNicknameInput(e.target.value)}
                  placeholder="Enter a nickname..."
                  className="input input-bordered w-full bg-base-100"
                  autoFocus
                  disabled={isSavingNickname}
                />
                <p className="mt-1 text-right text-[11px] text-base-content/50 tabular-nums">
                  {nicknameInput.length}/{MAX_NICKNAME_LENGTH}
                </p>
              </div>
              <div className="flex items-center justify-between gap-2">
                {nickname ? (
                  <button
                    type="button"
                    onClick={handleClearNickname}
                    disabled={isSavingNickname}
                    className="btn btn-ghost btn-sm text-error"
                  >
                    Remove
                  </button>
                ) : (
                  <span />
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setIsNicknameOpen(false)}
                    className="btn btn-ghost btn-sm"
                    disabled={isSavingNickname}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn btn-primary btn-sm"
                    disabled={isSavingNickname}
                  >
                    {isSavingNickname ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
export default ChatHeader;
