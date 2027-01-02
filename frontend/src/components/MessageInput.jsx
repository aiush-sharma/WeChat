import { useEffect, useRef, useState } from "react";
import { useChatStore } from "../store/useChatStore";
import { useAuthStore } from "../store/useAuthStore";
import { Camera, Image, Mic, Send, Square, Trash2, X } from "lucide-react";
import toast from "react-hot-toast";
import { playMessageSound } from "../lib/notificationSound";
import { compressImage } from "../lib/compressImage";
import CameraModal from "./CameraModal";

const MAX_RECORDING_SECONDS = 120;
const MAX_AUDIO_BYTES = 4.2 * 1024 * 1024;

const formatTimer = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const pickSupportedAudioMimeType = () => {
  if (typeof window === "undefined" || !window.MediaRecorder) return "";
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  return candidates.find((type) => window.MediaRecorder.isTypeSupported(type)) || "";
};

const readBlobAsDataUrl = (blob) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read voice message"));
    reader.readAsDataURL(blob);
  });

const MessageInput = () => {
  const [text, setText] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [audioPreview, setAudioPreview] = useState(null);
  const [audioDuration, setAudioDuration] = useState(0);

  const fileInputRef = useRef(null);
  const isSendingRef = useRef(false);
  const typingTimerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const audioStreamRef = useRef(null);
  const audioChunksRef = useRef([]);
  const recordTimerRef = useRef(null);
  const recordingSecondsRef = useRef(0);
  const cancelRecordingRef = useRef(false);

  const { sendMessage, selectedUser, relationship } = useChatStore();
  const socket = useAuthStore((state) => state.socket);

  const stopRecordingResources = () => {
    if (recordTimerRef.current) {
      window.clearInterval(recordTimerRef.current);
      recordTimerRef.current = null;
    }
    audioStreamRef.current?.getTracks().forEach((track) => track.stop());
    audioStreamRef.current = null;
  };

  useEffect(
    () => () => {
      window.clearTimeout(typingTimerRef.current);
      cancelRecordingRef.current = true;
      if (
        mediaRecorderRef.current &&
        mediaRecorderRef.current.state !== "inactive"
      ) {
        mediaRecorderRef.current.stop();
      }
      stopRecordingResources();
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
    const file = e.target.files?.[0];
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

  const removeAudio = () => {
    setAudioPreview(null);
    setAudioDuration(0);
  };

  const startRecording = async () => {
    if (isRecording || isSending) return;
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof window.MediaRecorder === "undefined"
    ) {
      toast.error("Voice messages are not supported in this browser");
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = pickSupportedAudioMimeType();
      const recorder = mimeType
        ? new window.MediaRecorder(stream, { mimeType })
        : new window.MediaRecorder(stream);

      audioStreamRef.current = stream;
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];
      recordingSecondsRef.current = 0;
      cancelRecordingRef.current = false;
      setRecordingSeconds(0);
      setAudioPreview(null);
      setAudioDuration(0);

      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      recorder.onstop = async () => {
        const finalDuration = Math.max(1, recordingSecondsRef.current);
        const chunks = audioChunksRef.current;
        const wasCancelled = cancelRecordingRef.current;
        audioChunksRef.current = [];
        mediaRecorderRef.current = null;
        stopRecordingResources();
        setIsRecording(false);
        setRecordingSeconds(0);

        if (wasCancelled || chunks.length === 0) return;

        const blobType = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunks, { type: blobType });
        if (blob.size > MAX_AUDIO_BYTES) {
          toast.error("Voice message is too large. Keep it shorter.");
          return;
        }
        try {
          const dataUrl = await readBlobAsDataUrl(blob);
          setAudioPreview(dataUrl);
          setAudioDuration(finalDuration);
        } catch (err) {
          toast.error(err.message || "Unable to save voice message");
        }
      };

      recorder.start();
      setIsRecording(true);

      recordTimerRef.current = window.setInterval(() => {
        recordingSecondsRef.current += 1;
        setRecordingSeconds(recordingSecondsRef.current);
        if (recordingSecondsRef.current >= MAX_RECORDING_SECONDS) {
          toast("Maximum voice message length reached (2:00)");
          if (mediaRecorderRef.current?.state === "recording") {
            mediaRecorderRef.current.stop();
          }
        }
      }, 1000);
    } catch (error) {
      stopRecordingResources();
      toast.error(
        error?.name === "NotAllowedError"
          ? "Allow microphone permission to record a voice message"
          : "Unable to access microphone",
      );
    }
  };

  const stopRecording = () => {
    cancelRecordingRef.current = false;
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    }
  };

  const cancelRecording = () => {
    cancelRecordingRef.current = true;
    if (mediaRecorderRef.current?.state === "recording") {
      mediaRecorderRef.current.stop();
    } else {
      stopRecordingResources();
      setIsRecording(false);
      setRecordingSeconds(0);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (isSendingRef.current || isRecording) return;
    if (!text.trim() && !imagePreview && !audioPreview) return;

    isSendingRef.current = true;
    setIsSending(true);
    try {
      const result = await sendMessage({
        text: text.trim(),
        image: imagePreview,
        audio: audioPreview,
        audioDuration: audioPreview ? audioDuration : 0,
      });

      if (!result) return;
      playMessageSound();
      setText("");
      setImagePreview(null);
      setAudioPreview(null);
      setAudioDuration(0);
      if (fileInputRef.current) fileInputRef.current.value = "";
    } catch {
      toast.error("Unable to send message");
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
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

  const canSend =
    !isSending && !isRecording && (Boolean(text.trim()) || Boolean(imagePreview) || Boolean(audioPreview));

  return (
    <div className="w-full border-t border-[#eee5de] bg-white p-4">
      {(imagePreview || audioPreview) && (
        <div className="mb-3 flex flex-wrap items-center gap-3">
          {imagePreview && (
            <div className="relative">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-20 h-20 object-cover rounded-lg border border-zinc-700"
              />
              <button
                onClick={removeImage}
                className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-base-300 flex items-center justify-center"
                type="button"
                aria-label="Remove image"
              >
                <X className="size-3" />
              </button>
            </div>
          )}

          {audioPreview && (
            <div className="flex items-center gap-2 rounded-xl bg-base-200 border border-base-300 px-3 py-2 max-w-full">
              <audio src={audioPreview} controls className="h-8 max-w-[210px] sm:max-w-[260px]" />
              <span className="text-xs opacity-70 tabular-nums shrink-0">
                {formatTimer(audioDuration)}
              </span>
              <button
                type="button"
                onClick={removeAudio}
                className="btn btn-ghost btn-xs btn-circle text-error"
                aria-label="Remove voice message"
              >
                <Trash2 size={14} />
              </button>
            </div>
          )}
        </div>
      )}

      {isRecording ? (
        <div className="flex items-center justify-between gap-3 rounded-xl bg-error/10 border border-error/30 px-4 py-2.5">
          <div className="flex items-center gap-2.5">
            <span className="size-2.5 rounded-full bg-error animate-pulse" />
            <span className="text-sm font-medium text-error">Recording voice...</span>
            <span className="text-sm font-mono tabular-nums">
              {formatTimer(recordingSeconds)}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={cancelRecording}
              className="btn btn-ghost btn-sm btn-circle text-error"
              aria-label="Cancel recording"
              title="Cancel"
            >
              <Trash2 size={18} />
            </button>
            <button
              type="button"
              onClick={stopRecording}
              className="btn btn-error btn-sm btn-circle text-white"
              aria-label="Stop recording"
              title="Stop recording"
            >
              <Square size={14} fill="currentColor" />
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSendMessage} className="flex items-center gap-2">
          <div className="flex-1 flex items-center gap-2">
            <input
              type="text"
              className="input input-bordered input-sm w-full rounded-xl border-[#eaded5] bg-[#fffdfb] sm:input-md"
              placeholder="Type a message..."
              value={text}
              onChange={(e) => handleTextChange(e.target.value)}
              disabled={isSending}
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
              className="btn btn-circle btn-sm text-primary sm:btn-md"
              onClick={() => setIsCameraOpen(true)}
              title="Open camera with filters"
              aria-label="Open camera with filters"
              disabled={isSending}
            >
              <Camera size={20} />
            </button>

            <button
              type="button"
              className={`btn btn-circle btn-sm sm:btn-md ${
                audioPreview ? "text-emerald-500" : "text-primary"
              }`}
              onClick={startRecording}
              title="Record voice message"
              aria-label="Record voice message"
              disabled={isSending}
            >
              <Mic size={20} />
            </button>

            <button
              type="button"
              className={`btn btn-circle btn-sm sm:btn-md ${
                imagePreview ? "text-emerald-500" : "text-zinc-400"
              }`}
              onClick={() => fileInputRef.current?.click()}
              title="Attach image"
              aria-label="Attach image"
              disabled={isSending}
            >
              <Image size={20} />
            </button>
          </div>
          <button
            type="submit"
            className="btn btn-sm btn-circle"
            disabled={!canSend}
            aria-label="Send message"
          >
            <Send size={20} />
          </button>
        </form>
      )}

      <CameraModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onCapture={(dataUrl) => setImagePreview(dataUrl)}
      />
    </div>
  );
};
export default MessageInput;
