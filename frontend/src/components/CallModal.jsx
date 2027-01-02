import { useEffect, useRef } from "react";
import {
  Mic,
  MicOff,
  Phone,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";
import { useCallStore } from "../store/useCallStore";

const formatDuration = (totalSeconds) => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
};

const CallModal = () => {
  const {
    callStatus,
    callType,
    peerUser,
    localStream,
    remoteStream,
    isMicMuted,
    isCameraOff,
    callDuration,
    acceptCall,
    declineCall,
    endCall,
    toggleMute,
    toggleCamera,
  } = useCallStore();

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const remoteAudioRef = useRef(null);

  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream || null;
    }
  }, [localStream, callStatus]);

  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream || null;
    }
    if (remoteAudioRef.current) {
      remoteAudioRef.current.srcObject = remoteStream || null;
    }
  }, [remoteStream, callStatus]);

  if (callStatus === "idle") return null;

  const isVideoCall = callType === "video";
  const showActiveMedia = callStatus === "connecting" || callStatus === "connected";
  const statusLabel =
    callStatus === "incoming"
      ? `Incoming ${isVideoCall ? "video" : "voice"} call...`
      : callStatus === "calling"
        ? "Calling..."
        : callStatus === "connecting"
          ? "Connecting..."
          : formatDuration(callDuration);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${isVideoCall ? "Video" : "Voice"} call with ${peerUser?.fullName || "user"}`}
    >
      {/* Hidden audio element ensures remote voice plays cleanly during audio calls */}
      {!isVideoCall && <audio ref={remoteAudioRef} autoPlay />}

      <div className="relative w-full max-w-3xl overflow-hidden rounded-2xl bg-base-200 shadow-2xl border border-base-300">
        {isVideoCall && showActiveMedia ? (
          <div className="relative aspect-video w-full bg-neutral">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="h-full w-full object-cover"
            />
            {callStatus === "connecting" && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-neutral/80 text-neutral-content gap-3">
                <img
                  src={peerUser?.profilePic || "/avatar.png"}
                  alt={peerUser?.fullName || "Caller"}
                  className="size-24 rounded-full object-cover border-2 border-base-100/40"
                />
                <p className="text-lg font-semibold">{peerUser?.fullName}</p>
                <p className="text-sm opacity-80">{statusLabel}</p>
              </div>
            )}

            {/* Top peer info pill */}
            <div className="absolute left-4 top-4 rounded-full bg-black/50 px-3.5 py-1.5 text-sm text-white backdrop-blur">
              <span className="font-medium">{peerUser?.fullName}</span>
              <span className="mx-2 opacity-60">•</span>
              <span className="tabular-nums opacity-90">{statusLabel}</span>
            </div>

            {/* Picture-in-picture local preview */}
            <div className="absolute bottom-20 right-4 w-32 sm:w-44 aspect-video overflow-hidden rounded-xl border border-white/25 bg-black shadow-lg">
              <video
                ref={localVideoRef}
                autoPlay
                muted
                playsInline
                className={`h-full w-full object-cover -scale-x-100 ${
                  isCameraOff ? "opacity-0" : "opacity-100"
                }`}
              />
              {isCameraOff && (
                <div className="absolute inset-0 flex items-center justify-center text-white/80">
                  <VideoOff size={20} />
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center gap-4 px-6 py-12 text-center">
            <div className="relative">
              <img
                src={peerUser?.profilePic || "/avatar.png"}
                alt={peerUser?.fullName || "Caller"}
                className={`size-28 rounded-full object-cover border-4 border-primary/40 ${
                  callStatus === "incoming" || callStatus === "calling"
                    ? "animate-pulse"
                    : ""
                }`}
              />
            </div>
            <div>
              <h3 className="text-xl font-semibold">
                {peerUser?.fullName || "Unknown user"}
              </h3>
              <p className="mt-1 text-sm text-base-content/70 tabular-nums">
                {statusLabel}
              </p>
            </div>
          </div>
        )}

        {/* Controls */}
        <div
          className={`flex items-center justify-center gap-4 p-4 ${
            isVideoCall && showActiveMedia
              ? "absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent"
              : "border-t border-base-300 bg-base-100"
          }`}
        >
          {callStatus === "incoming" ? (
            <>
              <button
                type="button"
                onClick={declineCall}
                className="btn btn-error btn-circle btn-lg text-white"
                aria-label="Decline call"
                title="Decline"
              >
                <PhoneOff size={24} />
              </button>
              <button
                type="button"
                onClick={acceptCall}
                className="btn btn-success btn-circle btn-lg text-white"
                aria-label="Accept call"
                title="Accept"
              >
                {isVideoCall ? <Video size={24} /> : <Phone size={24} />}
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={toggleMute}
                className={`btn btn-circle btn-md ${
                  isMicMuted
                    ? "btn-error text-white"
                    : "btn-neutral text-neutral-content"
                }`}
                aria-label={isMicMuted ? "Unmute microphone" : "Mute microphone"}
                title={isMicMuted ? "Unmute" : "Mute"}
              >
                {isMicMuted ? <MicOff size={20} /> : <Mic size={20} />}
              </button>

              {isVideoCall && (
                <button
                  type="button"
                  onClick={toggleCamera}
                  className={`btn btn-circle btn-md ${
                    isCameraOff
                      ? "btn-error text-white"
                      : "btn-neutral text-neutral-content"
                  }`}
                  aria-label={isCameraOff ? "Turn camera on" : "Turn camera off"}
                  title={isCameraOff ? "Turn camera on" : "Turn camera off"}
                >
                  {isCameraOff ? <VideoOff size={20} /> : <Video size={20} />}
                </button>
              )}

              <button
                type="button"
                onClick={endCall}
                className="btn btn-error btn-circle btn-md text-white"
                aria-label="End call"
                title="End call"
              >
                <PhoneOff size={20} />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CallModal;
