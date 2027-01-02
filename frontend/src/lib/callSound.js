// Web Audio API synthesized ringtones (no external audio files required).

let audioCtx = null;
let ringInterval = null;
let activeMode = null;

const getAudioContext = () => {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx || audioCtx.state === "closed") {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
};

const playTone = (ctx, freq, startAt, duration, gainPeak = 0.08, type = "sine") => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(gainPeak, startAt + 0.02);
  gain.gain.setValueAtTime(gainPeak, Math.max(startAt + 0.02, startAt + duration - 0.04));
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startAt);
  osc.stop(startAt + duration + 0.01);
};

const playIncomingPattern = () => {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;
  const t = ctx.currentTime;
  // Gentle melodic chime ringtone pattern
  playTone(ctx, 587.33, t, 0.22, 0.09, "sine"); // D5
  playTone(ctx, 783.99, t + 0.14, 0.24, 0.08, "sine"); // G5
  playTone(ctx, 987.77, t + 0.28, 0.32, 0.07, "sine"); // B5
  playTone(ctx, 783.99, t + 0.72, 0.22, 0.08, "sine"); // G5
  playTone(ctx, 987.77, t + 0.86, 0.36, 0.08, "sine"); // B5
};

const playOutgoingPattern = () => {
  const ctx = getAudioContext();
  if (!ctx || ctx.state !== "running") return;
  const t = ctx.currentTime;
  // Soft classic dual-frequency ringback tone (440 Hz + 480 Hz)
  playTone(ctx, 440, t, 0.9, 0.04, "sine");
  playTone(ctx, 480, t, 0.9, 0.04, "sine");
};

export const stopRingSound = () => {
  if (ringInterval) {
    clearInterval(ringInterval);
    ringInterval = null;
  }
  activeMode = null;
  if (audioCtx && audioCtx.state !== "closed") {
    audioCtx.close().catch(() => {});
  }
  audioCtx = null;
};

export const startRingSound = (mode) => {
  if (activeMode === mode) return;
  stopRingSound();
  activeMode = mode;

  try {
    const play = mode === "incoming" ? playIncomingPattern : playOutgoingPattern;
    const periodMs = mode === "incoming" ? 2200 : 3200;
    // Prime context immediately; browsers may unlock audio on first user click.
    getAudioContext();
    play();
    ringInterval = setInterval(play, periodMs);
  } catch {
    // Ignore audio initialization failures (e.g., restricted environments).
  }
};
