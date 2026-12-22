// Synthesized cute animal voices via Web Audio API (zero external assets, works offline & on Android)
let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

function playTone(ctx, { type = 'sine', startFreq, endFreq, startTime, duration, volume = 0.14 }) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(startFreq, startTime);
  if (endFreq && endFreq !== startFreq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + duration);
  }
  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.linearRampToValueAtTime(volume, startTime + Math.min(0.02, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

/**
 * Plays a distinct cute animal sound for the given pet species.
 */
export function playPetVoice(species = 'pip') {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  switch (species) {
    case 'mochi': // Cat "meow"
      playTone(ctx, { type: 'triangle', startFreq: 520, endFreq: 780, startTime: now, duration: 0.12, volume: 0.15 });
      playTone(ctx, { type: 'triangle', startFreq: 780, endFreq: 410, startTime: now + 0.11, duration: 0.22, volume: 0.15 });
      break;
    case 'boba': // Pup double "arf! arf!"
      playTone(ctx, { type: 'sawtooth', startFreq: 260, endFreq: 420, startTime: now, duration: 0.08, volume: 0.09 });
      playTone(ctx, { type: 'sawtooth', startFreq: 290, endFreq: 460, startTime: now + 0.13, duration: 0.09, volume: 0.09 });
      break;
    case 'pebble': // Froggy "ribbit-ribbit"
      playTone(ctx, { type: 'square', startFreq: 160, endFreq: 340, startTime: now, duration: 0.09, volume: 0.06 });
      playTone(ctx, { type: 'square', startFreq: 180, endFreq: 410, startTime: now + 0.14, duration: 0.11, volume: 0.06 });
      break;
    case 'nori': // Panda gentle squeak-hum
      playTone(ctx, { type: 'sine', startFreq: 360, endFreq: 490, startTime: now, duration: 0.16, volume: 0.14 });
      playTone(ctx, { type: 'sine', startFreq: 420, endFreq: 320, startTime: now + 0.18, duration: 0.14, volume: 0.12 });
      break;
    case 'ziggy': // Starry cloud sparkle arpeggio
      playTone(ctx, { type: 'sine', startFreq: 587, endFreq: 659, startTime: now, duration: 0.09, volume: 0.12 });
      playTone(ctx, { type: 'sine', startFreq: 784, endFreq: 988, startTime: now + 0.08, duration: 0.11, volume: 0.12 });
      playTone(ctx, { type: 'sine', startFreq: 1175, endFreq: 1318, startTime: now + 0.16, duration: 0.14, volume: 0.1 });
      break;
    case 'pip': // Coral Flower / Chick double chirp
    default:
      playTone(ctx, { type: 'sine', startFreq: 880, endFreq: 1280, startTime: now, duration: 0.08, volume: 0.13 });
      playTone(ctx, { type: 'sine', startFreq: 960, endFreq: 1420, startTime: now + 0.11, duration: 0.1, volume: 0.13 });
      break;
  }
}
