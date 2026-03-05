import { WebHaptics } from 'web-haptics';

const SUCCESS_PATTERN = [
  { duration: 30 },
  { delay: 60, duration: 40, intensity: 1 },
] as const;

let hapticsInstance: WebHaptics | null = null;
let audioContext: AudioContext | null = null;
let masterGainNode: GainNode | null = null;

function getHapticsInstance() {
  if (typeof window === 'undefined') {
    return null;
  }

  if (!hapticsInstance) {
    hapticsInstance = new WebHaptics({
      debug: false,
      showSwitch: false,
    });
  }

  return hapticsInstance;
}

function getAudioContext() {
  if (typeof window === 'undefined') {
    return null;
  }

  const AudioContextCtor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) {
    return null;
  }

  if (!audioContext) {
    audioContext = new AudioContextCtor();
    masterGainNode = audioContext.createGain();
    masterGainNode.gain.value = 0.5;
    masterGainNode.connect(audioContext.destination);
  }

  return audioContext;
}

function scheduleTone(ctx: AudioContext, startTime: number, duration: number, frequency: number, volume: number) {
  const oscillator = ctx.createOscillator();
  const gain = ctx.createGain();

  oscillator.type = 'square';
  oscillator.frequency.value = frequency;

  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  oscillator.connect(gain);
  gain.connect(masterGainNode ?? ctx.destination);

  oscillator.start(startTime);
  oscillator.stop(startTime + duration);

  oscillator.onended = () => {
    oscillator.disconnect();
    gain.disconnect();
  };
}

function playSuccessSound() {
  const ctx = getAudioContext();
  if (!ctx) {
    return;
  }

  const startChime = () => {
    const now = ctx.currentTime;
    scheduleTone(ctx, now, 0.09, 660, 0.10);
    scheduleTone(ctx, now + 0.12, 0.12, 1046, 0.12);
  };

  if (ctx.state === 'running') {
    startChime();
    return;
  }

  void ctx.resume().then(startChime).catch(() => {
    // Keep silent on resume failures (browser policy/device restrictions).
  });
}

export function triggerSuccessHaptic() {
  playSuccessSound();

  try {
    const haptics = getHapticsInstance();
    if (haptics) {
      void haptics.trigger([...SUCCESS_PATTERN]);
    }
  } catch {
    // Do not block sound feedback if haptics initialization fails.
  }
}
