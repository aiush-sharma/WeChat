import { useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Image, Send, X } from "lucide-react";
import toast from "react-hot-toast";
import { playMessageSound } from "../lib/notificationSound";
import { compressImage } from "../lib/compressImage";
import CameraModal from "./CameraModal";

const MessageInput = () => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef(null);
  const { sendMessage, selectedUser, relationship } = useChatStore();
  const socket = useAuthStore((state) => state.socket);
  const typingTimerRef = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(typingTimerRef.current);
      if (socket && selectedUser && relationship.status === "accepted") {
        socket.emit("typing", {
          receiverId: selectedUser._id,
          isTyping: false,
        });
      }
    },
    [socket, selectedUser, relationship.status],
  );

  const handleImageChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      setImagePreview(await compressImage(file));
    } catch (error) {
      toast.error(error.message || "Unable to process image");
    }
  };

  const removeImage = () => {
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!text.trim() && !imagePreview) return;

    try {
      const result = await sendMessage({
        text: text.trim(),
        image: imagePreview,
      });

      if (!result) return;
      playMessageSound();
      setText("");
      setImagePreview(null);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      toast.error("Unable to send message");
    }
  };

  const handleTextChange = (value) => {
    setText(value);
    if (!socket || !selectedUser || relationship.status !== "accepted") return;
    socket.emit("typing", { receiverId: selectedUser._id, isTyping: true });
    window.clearTimeout(typingTimerRef.current);
    typingTimerRef.current = window.setTimeout(() => {
      socket.emit("typing", { receiverId: selectedUser._id, isTyping: false });
    }, 800);
  };

  return (
    <div className="p-4 w-full">
      {imagePreview && (
        <div className="mb-3 flex items-center gap-2">
          <div className="relative">
            <img
              src={imagePreview}
              alt="Preview"
              className="w-20 h-20 object-cover rounded-lg border border-zinc-700"
            />
            <button
              onClick={removeImage}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-base-300
              flex items-center justify-center"
              type="button"
            >
              <X className="size-3" />
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleSendMessage} className="flex items-center gap-2">
        <div className="flex-1 flex gap-2">
          <input
            type="text"
            className="w-full input input-bordered rounded-lg input-sm sm:input-md"
            placeholder="Type a message..."
            value={text}
            onChange={(e) => handleTextChange(e.target.value)}
          />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            ref={fileInputRef}
            onChange={handleImageChange}
          />

          <button
            type="button"
            className="btn btn-circle btn-sm sm:btn-md text-rose-500"
            onClick={() => setIsCameraOpen(true)}
            title="Open camera with filters"
            aria-label="Open camera with filters"
          >
            <Camera size={20} />
          </button>

          <button
            type="button"
            className={`btn btn-circle btn-sm sm:btn-md
                     ${imagePreview ? "text-emerald-500" : "text-zinc-400"}`}
            onClick={() => fileInputRef.current?.click()}
            title="Attach image"
            aria-label="Attach image"
          >
            <Image size={20} />
          </button>
        </div>
        <button
          type="submit"
          className="btn btn-sm btn-circle"
          disabled={!text.trim() && !imagePreview}
        >
          <Send size={22} />
        </button>
      </form>

      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => setImagePreview(dataUrl)}
      />
    </div>
  );
};
export default MessageInput;
