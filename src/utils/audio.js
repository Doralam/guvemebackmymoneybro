// Pure Web Audio API synthesizer + haptic helper (zero external audio files)

const MUTE_KEY = 'hell_aa_8000_muted_v1';

let audioCtx = null;
let muted = false;
let heartbeatTimer = null;
let tinnitusOsc = null;
let tinnitusGain = null;
let currentAtmosphere = { chill: 0, active: false };

try {
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  muted = false;
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function unlockAudio() {
  const ctx = getCtx();
  if (!ctx) return;
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore unlock failures on restricted devices
  }
}

export function isMuted() {
  return muted;
}

export function setMuted(nextMuted) {
  muted = Boolean(nextMuted);
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
  if (muted) {
    stopAtmosphere();
  } else if (currentAtmosphere.active) {
    setAtmosphere(currentAtmosphere.chill, true);
  }
}

export function vibrate(pattern) {
  try {
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      navigator.vibrate(pattern);
    }
  } catch {
    // Ignore unsupported vibration
  }
}

function playTone(freq, duration, { type = 'sine', gain = 0.08, delay = 0, freqEnd = null } = {}) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const vol = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (freqEnd !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
  }
  vol.gain.setValueAtTime(0.0001, now);
  vol.gain.linearRampToValueAtTime(gain, now + 0.012);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(vol);
  vol.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function playNoiseBurst(duration, { freq = 1800, q = 1.2, gain = 0.12, delay = 0, type = 'bandpass' } = {}) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i += 1) {
    data[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(freq, ctx.currentTime + delay);
  filter.Q.setValueAtTime(q, ctx.currentTime + delay);

  const vol = ctx.createGain();
  const now = ctx.currentTime + delay;
  vol.gain.setValueAtTime(gain, now);
  vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  src.connect(filter);
  filter.connect(vol);
  vol.connect(ctx.destination);
  src.start(now);
  src.stop(now + duration + 0.02);
}

export function playWhatsAppDing() {
  playTone(880, 0.11, { type: 'triangle', gain: 0.055, delay: 0 });
  playTone(1174.66, 0.19, { type: 'sine', gain: 0.06, delay: 0.085 });
}

export function playMessageSent() {
  playTone(520, 0.08, { type: 'sine', gain: 0.05, freqEnd: 860 });
}

export function playTypingTick() {
  playTone(260 + Math.random() * 60, 0.028, { type: 'triangle', gain: 0.018 });
}

export function playGlassCrack() {
  playNoiseBurst(0.24, { freq: 3400, q: 0.9, gain: 0.16, type: 'highpass' });
  playNoiseBurst(0.18, { freq: 1800, q: 2.2, gain: 0.1, delay: 0.04 });
  playTone(2480, 0.35, { type: 'sawtooth', gain: 0.035, freqEnd: 410 });
  playTone(1360, 0.42, { type: 'triangle', gain: 0.04, delay: 0.03, freqEnd: 220 });
  playTone(110, 0.38, { type: 'sine', gain: 0.12, freqEnd: 48 });
}

export function playPayMeCoin() {
  playTone(987.77, 0.14, { type: 'sine', gain: 0.075, delay: 0 });
  playTone(1318.51, 0.28, { type: 'triangle', gain: 0.08, delay: 0.09 });
  playTone(1975.53, 0.24, { type: 'sine', gain: 0.045, delay: 0.14 });
}

export function playQteAlarm() {
  playTone(760, 0.11, { type: 'square', gain: 0.042, freqEnd: 620 });
  playTone(520, 0.1, { type: 'sawtooth', gain: 0.035, delay: 0.12, freqEnd: 440 });
}

export function playChiliSizzle() {
  playNoiseBurst(0.32, { freq: 2600, q: 0.7, gain: 0.09, type: 'bandpass' });
  playTone(180, 0.14, { type: 'sine', gain: 0.04, freqEnd: 95 });
}

export function playSnapCharge(progress) {
  const freq = 140 + progress * 460;
  playTone(freq, 0.09, { type: 'sawtooth', gain: 0.018 + progress * 0.025 });
}

export function playHeartbeatBeat() {
  if (muted) return;
  playTone(62, 0.16, { type: 'sine', gain: 0.11, freqEnd: 38 });
  playTone(54, 0.18, { type: 'sine', gain: 0.08, delay: 0.18, freqEnd: 34 });
}

export function playSwooshPop(index = 0) {
  const base = 360 + (index % 5) * 90;
  playTone(base, 0.12, { type: 'sine', gain: 0.045, freqEnd: base * 1.9 });
  playNoiseBurst(0.11, { freq: 1400 + index * 240, q: 1.4, gain: 0.045, delay: 0.01 });
}

export function playPosBeep() {
  playTone(2480, 0.24, { type: 'sine', gain: 0.095, delay: 0 });
  playTone(2480, 0.22, { type: 'triangle', gain: 0.035, delay: 0 });
}

export function playReceiptPrint() {
  for (let i = 0; i < 5; i += 1) {
    playNoiseBurst(0.065, { freq: 2900 + i * 160, q: 2.4, gain: 0.055, delay: i * 0.105, type: 'bandpass' });
    playTone(420 + (i % 2) * 55, 0.045, { type: 'square', gain: 0.012, delay: i * 0.105 });
  }
}

export function playHeartacheThud() {
  playTone(90, 0.55, { type: 'sine', gain: 0.16, freqEnd: 32 });
  playTone(65, 0.65, { type: 'triangle', gain: 0.06, delay: 0.04, freqEnd: 28 });
  playTone(523.25, 0.32, { type: 'sine', gain: 0.025, delay: 0.02, freqEnd: 466.16 });
}

export function playFaceIdUnlock() {
  playTone(987.77, 0.09, { type: 'sine', gain: 0.045, delay: 0 });
  playTone(1318.51, 0.16, { type: 'sine', gain: 0.05, delay: 0.075 });
  playNoiseBurst(0.035, { freq: 3800, q: 3.0, gain: 0.025, delay: 0.06, type: 'highpass' });
}

export function playStampSlam() {
  playTone(145, 0.26, { type: 'sine', gain: 0.18, freqEnd: 38 });
  playTone(96, 0.22, { type: 'triangle', gain: 0.09, delay: 0.01, freqEnd: 30 });
  playNoiseBurst(0.14, { freq: 1100, q: 0.9, gain: 0.11, type: 'bandpass' });
}

export function playLeatherSlap() {
  playTone(132, 0.11, { type: 'sine', gain: 0.14, freqEnd: 52 });
  playNoiseBurst(0.085, { freq: 950, q: 1.1, gain: 0.1, type: 'bandpass' });
}

export function playTableThud() {
  playTone(115, 0.28, { type: 'sine', gain: 0.22, freqEnd: 36 });
  playTone(74, 0.22, { type: 'triangle', gain: 0.1, delay: 0.015, freqEnd: 28 });
  playNoiseBurst(0.12, { freq: 420, q: 1.0, gain: 0.12, type: 'lowpass' });
}

export function playPhoneBuzz() {
  playTone(155, 0.18, { type: 'sawtooth', gain: 0.042, delay: 0, freqEnd: 148 });
  playTone(168, 0.18, { type: 'triangle', gain: 0.032, delay: 0 });
  playTone(155, 0.22, { type: 'sawtooth', gain: 0.042, delay: 0.25, freqEnd: 146 });
  playTone(168, 0.22, { type: 'triangle', gain: 0.032, delay: 0.25 });
}

export function playChairLeave(index = 0) {
  playNoiseBurst(0.18, { freq: 620 + index * 90, q: 2.2, gain: 0.055, delay: 0, type: 'bandpass' });
  playTone(210 + index * 32, 0.09, { type: 'triangle', gain: 0.025, delay: 0.04, freqEnd: 165 + index * 20 });
}

function stopAtmosphere() {
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
  if (tinnitusOsc) {
    try {
      tinnitusOsc.stop();
      tinnitusOsc.disconnect();
    } catch {
      // ignore
    }
    tinnitusOsc = null;
  }
  if (tinnitusGain) {
    try {
      tinnitusGain.disconnect();
    } catch {
      // ignore
    }
    tinnitusGain = null;
  }
}

export function setAtmosphere(chillPercent, active) {
  currentAtmosphere = { chill: chillPercent, active };
  if (muted || !active || chillPercent < 70) {
    stopAtmosphere();
    return;
  }

  const intervalMs = chillPercent >= 85 ? 880 : 1200;
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
  }
  heartbeatTimer = setInterval(() => {
    if (!muted && currentAtmosphere.active && currentAtmosphere.chill >= 70) {
      playHeartbeatBeat();
    }
  }, intervalMs);

  // Subtle high-pitch tinnitus only when chill >= 80
  if (chillPercent >= 80) {
    const ctx = getCtx();
    if (ctx && !tinnitusOsc) {
      try {
        tinnitusOsc = ctx.createOscillator();
        tinnitusGain = ctx.createGain();
        tinnitusOsc.type = 'sine';
        tinnitusOsc.frequency.setValueAtTime(4200, ctx.currentTime);
        tinnitusGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        const targetGain = chillPercent >= 90 ? 0.009 : 0.0055;
        tinnitusGain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 1.2);
        tinnitusOsc.connect(tinnitusGain);
        tinnitusGain.connect(ctx.destination);
        tinnitusOsc.start();
      } catch {
        tinnitusOsc = null;
        tinnitusGain = null;
      }
    }
  } else if (tinnitusOsc) {
    try {
      tinnitusOsc.stop();
      tinnitusOsc.disconnect();
    } catch {
      // ignore
    }
    tinnitusOsc = null;
    tinnitusGain = null;
  }
}

export function cleanupAudio() {
  stopAtmosphere();
}
