import { useCallback, useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  RefreshCw,
  RotateCcw,
  Sparkles,
  X,
} from "lucide-react";
import toast from "react-hot-toast";

const CAMERA_FILTERS = [
  {
    id: "natural",
    name: "Natural",
    swatch: "from-stone-200 to-stone-400",
    cssFilter: "none",
    tint: null,
  },
  {
    id: "rose-glow",
    name: "Rose Glow",
    swatch: "from-pink-200 to-rose-400",
    cssFilter: "brightness(1.08) contrast(0.97) saturate(1.12)",
    tint: "rgba(255, 160, 190, 0.16)",
  },
  {
    id: "peach-dream",
    name: "Peach Dream",
    swatch: "from-orange-200 to-rose-300",
    cssFilter: "brightness(1.07) saturate(1.15) sepia(0.12)",
    tint: "rgba(255, 190, 150, 0.18)",
  },
  {
    id: "soft-glam",
    name: "Soft Glam",
    swatch: "from-amber-100 to-pink-300",
    cssFilter: "brightness(1.12) contrast(1.04) saturate(1.06)",
    tint: "rgba(255, 225, 235, 0.14)",
  },
  {
    id: "lavender-mist",
    name: "Lavender",
    swatch: "from-purple-200 to-indigo-300",
    cssFilter: "brightness(1.06) contrast(0.96) saturate(1.08) hue-rotate(-8deg)",
    tint: "rgba(195, 165, 255, 0.18)",
  },
  {
    id: "golden-hour",
    name: "Golden Hour",
    swatch: "from-yellow-200 to-amber-500",
    cssFilter: "brightness(1.08) contrast(1.04) saturate(1.22) sepia(0.22)",
    tint: "rgba(255, 200, 100, 0.18)",
  },
  {
    id: "cotton-candy",
    name: "Cotton Candy",
    swatch: "from-pink-300 via-fuchsia-200 to-sky-300",
    cssFilter: "brightness(1.1) contrast(0.95) saturate(1.25)",
    tint: "linear-gradient(135deg, rgba(255,150,210,0.22), rgba(145,210,255,0.2))",
  },
  {
    id: "vintage-film",
    name: "Vintage Film",
    swatch: "from-amber-200 to-stone-500",
    cssFilter: "contrast(0.94) brightness(1.02) sepia(0.3) saturate(0.92)",
    tint: "rgba(215, 175, 140, 0.18)",
  },
  {
    id: "pearl-bright",
    name: "Pearl Bright",
    swatch: "from-white to-slate-200",
    cssFilter: "brightness(1.18) contrast(0.94) saturate(0.9)",
    tint: "rgba(255, 255, 255, 0.14)",
  },
  {
    id: "cherry-blush",
    name: "Cherry Blush",
    swatch: "from-rose-400 to-red-500",
    cssFilter: "brightness(1.05) contrast(1.08) saturate(1.32)",
    tint: "rgba(244, 63, 94, 0.13)",
  },
  {
    id: "mocha-chic",
    name: "Mocha Chic",
    swatch: "from-amber-300 to-amber-900",
    cssFilter: "brightness(1.02) contrast(1.06) sepia(0.28) saturate(0.95)",
    tint: "rgba(120, 72, 48, 0.16)",
  },
  {
    id: "butterfly-dew",
    name: "Butterfly Dew",
    swatch: "from-cyan-200 to-pink-300",
    cssFilter: "brightness(1.1) contrast(0.98) saturate(1.18) hue-rotate(6deg)",
    tint: "linear-gradient(135deg, rgba(165,243,252,0.18), rgba(249,168,212,0.18))",
  },
  {
    id: "classic-noir",
    name: "Classic Noir",
    swatch: "from-zinc-400 to-zinc-900",
    cssFilter: "grayscale(1) contrast(1.14) brightness(1.04)",
    tint: null,
  },
];

const parseLinearGradient = (tint) => {
  if (!tint?.startsWith("linear-gradient(")) return null;
  const matches = tint.match(/rgba\([^)]+\)/g);
  if (!matches || matches.length < 2) return null;
  return [matches[0], matches[1]];
};

const CameraModal = ({ isOpen, onClose, onCapture }) => {
  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const [facingMode, setFacingMode] = useState("user");
  const [selectedFilterId, setSelectedFilterId] = useState("rose-glow");
  const [capturedUrl, setCapturedUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const activeFilter =
    CAMERA_FILTERS.find((item) => item.id === selectedFilterId) || CAMERA_FILTERS[0];

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop());
    streamRef.current = null;
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  useEffect(() => {
    if (!isOpen || capturedUrl) return undefined;
    let cancelled = false;

    const startCamera = async () => {
      setIsLoading(true);
      setError("");
      stopCamera();

      if (!navigator.mediaDevices?.getUserMedia) {
        setError("Camera is not supported in this browser or connection");
        setIsLoading(false);
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err?.name === "NotAllowedError"
              ? "Allow camera permission to take a photo"
              : "Unable to open camera",
          );
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [isOpen, facingMode, capturedUrl, stopCamera]);

  useEffect(() => {
    if (!isOpen) {
      stopCamera();
      setCapturedUrl(null);
      setError("");
    }
  }, [isOpen, stopCamera]);

  if (!isOpen) return null;

  const handleCapture = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) {
      toast.error("Camera is not ready yet");
      return;
    }

    const maxDim = 1080;
    const scale = Math.min(1, maxDim / Math.max(video.videoWidth, video.videoHeight));
    const width = Math.max(1, Math.round(video.videoWidth * scale));
    const height = Math.max(1, Math.round(video.videoHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      toast.error("Unable to capture photo");
      return;
    }

    ctx.save();
    if (activeFilter.cssFilter && activeFilter.cssFilter !== "none") {
      ctx.filter = activeFilter.cssFilter;
    }
    if (facingMode === "user") {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, width, height);
    ctx.restore();

    if (activeFilter.tint) {
      const gradientColors = parseLinearGradient(activeFilter.tint);
      if (gradientColors) {
        const grad = ctx.createLinearGradient(0, 0, width, height);
        grad.addColorStop(0, gradientColors[0]);
        grad.addColorStop(1, gradientColors[1]);
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = activeFilter.tint;
      }
      ctx.fillRect(0, 0, width, height);
    }

    const dataUrl = canvas.toDataURL("image/jpeg", 0.86);
    stopCamera();
    setCapturedUrl(dataUrl);
  };

  const handleUsePhoto = () => {
    if (!capturedUrl) return;
    onCapture(capturedUrl);
    setCapturedUrl(null);
    onClose();
  };

  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-sm p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Camera with filters"
    >
      <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-base-200 shadow-2xl border border-base-300">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-base-300">
          <div className="flex items-center gap-2 font-semibold text-sm">
            <Sparkles className="size-4 text-rose-500" />
            <span>Beauty Camera</span>
            <span className="badge badge-sm badge-ghost">{activeFilter.name}</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-square"
            aria-label="Close camera"
          >
            <X size={18} />
          </button>
        </div>

        {/* Viewport */}
        <div className="relative aspect-[3/4] max-h-[58vh] w-full overflow-hidden bg-black flex items-center justify-center">
          {capturedUrl ? (
            <img
              src={capturedUrl}
              alt="Captured preview"
              className="h-full w-full object-cover"
            />
          ) : error ? (
            <div className="px-6 text-center text-white/80 text-sm space-y-2">
              <Camera className="size-8 mx-auto opacity-60" />
              <p>{error}</p>
            </div>
          ) : (
            <>
              <video
                ref={videoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-cover transition-all duration-200 ${
                  facingMode === "user" ? "-scale-x-100" : ""
                }`}
                style={{ filter: activeFilter.cssFilter }}
              />
              {activeFilter.tint && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{ background: activeFilter.tint }}
                />
              )}
              {isLoading && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60 text-white text-sm">
                  Opening camera...
                </div>
              )}
            </>
          )}
        </div>

        {/* Filter picker */}
        {!capturedUrl && !error && (
          <div className="px-3 py-3 bg-base-100 border-t border-base-300">
            <div className="flex gap-2 overflow-x-auto pb-1">
              {CAMERA_FILTERS.map((filter) => {
                const isSelected = filter.id === selectedFilterId;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setSelectedFilterId(filter.id)}
                    className={`flex shrink-0 flex-col items-center gap-1 rounded-xl px-2 py-1.5 transition ${
                      isSelected
                        ? "bg-rose-500/15 ring-2 ring-rose-500"
                        : "hover:bg-base-200"
                    }`}
                  >
                    <span
                      className={`size-9 rounded-full bg-gradient-to-br ${filter.swatch} border border-base-300 shadow-sm`}
                    />
                    <span className="text-[11px] font-medium whitespace-nowrap">
                      {filter.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-center gap-5 px-4 py-4 bg-base-200 border-t border-base-300">
          {capturedUrl ? (
            <>
              <button
                type="button"
                onClick={() => setCapturedUrl(null)}
                className="btn btn-outline btn-sm gap-2"
              >
                <RotateCcw size={16} />
                Retake
              </button>
              <button
                type="button"
                onClick={handleUsePhoto}
                className="btn btn-primary btn-sm gap-2"
              >
                <Check size={16} />
                Use Photo
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleFlipCamera}
                className="btn btn-ghost btn-circle"
                disabled={isLoading || Boolean(error)}
                aria-label="Flip camera"
                title="Switch camera"
              >
                <RefreshCw size={20} />
              </button>
              <button
                type="button"
                onClick={handleCapture}
                disabled={isLoading || Boolean(error)}
                aria-label="Take photo"
                className="size-16 rounded-full border-4 border-rose-500 bg-white hover:scale-105 active:scale-95 transition flex items-center justify-center disabled:opacity-40"
              >
                <span className="size-12 rounded-full bg-rose-500/90" />
              </button>
              <div className="w-12" />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CameraModal;
