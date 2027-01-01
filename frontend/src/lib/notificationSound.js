export const playMessageSound = (doubleTick = false) => {
  if (typeof window === "undefined" || !window.AudioContext) return;

  const context = new window.AudioContext();
  void context.resume();
  const playTick = (startAt) => {
    const oscillator = context.createOscillator();
    const volume = context.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = 880;
    volume.gain.setValueAtTime(0.0001, startAt);
    volume.gain.exponentialRampToValueAtTime(0.12, startAt + 0.01);
    volume.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.09);
    oscillator.connect(volume);
    volume.connect(context.destination);
    oscillator.start(startAt);
    oscillator.stop(startAt + 0.1);
  };

  const startAt = context.currentTime;
  playTick(startAt);
  if (doubleTick) playTick(startAt + 0.15);
  window.setTimeout(() => context.close(), doubleTick ? 400 : 250);
};
