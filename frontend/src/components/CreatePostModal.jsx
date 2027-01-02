import { useEffect, useRef, useState } from "react";
import { Film, ImagePlus, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import { axiosInstance } from "../lib/axios";
import { compressImage } from "../lib/compressImage";

const MAX_VIDEO_BYTES = 5.5 * 1024 * 1024;
const MAX_CAPTION_LENGTH = 500;

const readFileAsDataUrl = (file) =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error("Unable to read file"));
    reader.readAsDataURL(file);
  });

const CreatePostModal = ({ isOpen, onClose, onPostCreated }) => {
  const fileInputRef = useRef(null);
  const [mediaType, setMediaType] = useState(null);
  const [mediaUrl, setMediaUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setMediaType(null);
      setMediaUrl("");
      setCaption("");
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    try {
      if (file.type.startsWith("image/")) {
        const compressed = await compressImage(file, {
          maxDimension: 1280,
          quality: 0.82,
        });
        setMediaType("image");
        setMediaUrl(compressed);
      } else if (file.type.startsWith("video/")) {
        if (file.size > MAX_VIDEO_BYTES) {
          toast.error("Please choose a video smaller than 5.5 MB");
          return;
        }
        const dataUrl = await readFileAsDataUrl(file);
        setMediaType("video");
        setMediaUrl(dataUrl);
      } else {
        toast.error("Please select an image or video file");
      }
    } catch (error) {
      toast.error(error.message || "Unable to load selected file");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!mediaUrl || !mediaType || isSubmitting) return;

    setIsSubmitting(true);
    try {
      const res = await axiosInstance.post("/posts", {
        mediaType,
        mediaUrl,
        caption: caption.trim(),
      });
      toast.success("Post shared!");
      onPostCreated(res.data);
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.message || "Unable to share post");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create new post"
    >
      <div className="w-full max-w-lg rounded-2xl bg-base-200 border border-base-300 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-base-300">
          <h2 className="font-semibold text-base">Create New Post</h2>
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square"
            onClick={onClose}
            aria-label="Close create post modal"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={handleFileChange}
          />

          {mediaUrl ? (
            <div className="relative rounded-xl overflow-hidden bg-black aspect-square max-h-80 w-full flex items-center justify-center">
              {mediaType === "video" ? (
                <video
                  src={mediaUrl}
                  controls
                  playsInline
                  className="h-full w-full object-contain"
                />
              ) : (
                <img
                  src={mediaUrl}
                  alt="Post preview"
                  className="h-full w-full object-contain"
                />
              )}
              <button
                type="button"
                onClick={() => {
                  setMediaType(null);
                  setMediaUrl("");
                  if (fileInputRef.current) fileInputRef.current.value = "";
                }}
                className="btn btn-circle btn-xs absolute top-2 right-2 bg-black/70 text-white border-none"
                aria-label="Remove media"
              >
                <X size={14} />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isProcessing}
              className="w-full aspect-[4/3] rounded-xl border-2 border-dashed border-base-content/25 bg-base-100 hover:border-primary transition flex flex-col items-center justify-center gap-2 p-6 text-center"
            >
              <div className="flex items-center gap-3 text-rose-500">
                <ImagePlus size={28} />
                <Film size={28} />
              </div>
              <p className="font-medium text-sm">
                {isProcessing ? "Preparing media..." : "Select a photo or video"}
              </p>
              <p className="text-xs text-base-content/60">
                Photos auto-compress • Videos up to 5.5 MB
              </p>
            </button>
          )}

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs text-base-content/60">
              <label htmlFor="post-caption">Caption</label>
              <span className="tabular-nums">
                {caption.length}/{MAX_CAPTION_LENGTH}
              </span>
            </div>
            <textarea
              id="post-caption"
              rows={2}
              maxLength={MAX_CAPTION_LENGTH}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a caption..."
              className="textarea textarea-bordered w-full bg-base-100 resize-none"
              disabled={isSubmitting}
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-ghost btn-sm"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm gap-2"
              disabled={!mediaUrl || isProcessing || isSubmitting}
            >
              <Upload size={16} />
              {isSubmitting ? "Posting..." : "Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePostModal;
