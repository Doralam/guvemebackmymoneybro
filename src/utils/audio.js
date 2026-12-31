// Pure Web Audio API synthesizer + haptic helper (zero external audio files, zero speechSynthesis)

const MUTE_KEY = 'hell_aa_8000_muted_v1';

let audioCtx = null;
let masterGain = null;
let compressor = null;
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

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(muted ? 0 : 0.92, audioCtx.currentTime);

    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-12, audioCtx.currentTime);
    compressor.knee.setValueAtTime(18, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(6, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.15, audioCtx.currentTime);

    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);
  }
  return audioCtx;
}

function runWhenReady(fn) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx || !masterGain) return;
  if (ctx.state === 'running') {
    fn(ctx, masterGain);
    return;
  }
  ctx.resume()
    .then(() => {
      if (!muted && ctx.state === 'running' && masterGain) {
        fn(ctx, masterGain);
      }
    })
    .catch(() => {});
}

export function resumeAudioIfNeeded() {
  if (!audioCtx || muted) return;
  if (audioCtx.state !== 'running') {
    audioCtx.resume().catch(() => {});
  }
}

export function unlockAudio({ playConfirm = false } = {}) {
  const ctx = getCtx();
  if (!ctx) return;

  if (masterGain && !muted) {
    masterGain.gain.setValueAtTime(0.92, ctx.currentTime);
  }

  let resumePromise = Promise.resolve();
  if (ctx.state !== 'running') {
    try {
      resumePromise = ctx.resume();
    } catch {
      resumePromise = Promise.resolve();
    }
  }

  // Play a 1-sample silent buffer synchronously inside user gesture to unlock iOS WebKit audio hardware
  try {
    const buf = ctx.createBuffer(1, 1, 22050);
    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.connect(ctx.destination);
    src.start(0);
  } catch {
    // Ignore unlock failures on restricted devices
  }

  if (playConfirm && !muted) {
    if (ctx.state === 'running') {
      playStartChime();
    } else {
      resumePromise
        .then(() => {
          if (!muted && ctx.state === 'running') {
            playStartChime();
          }
        })
        .catch(() => {});
    }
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
  if (audioCtx && masterGain) {
    masterGain.gain.setValueAtTime(muted ? 0 : 0.92, audioCtx.currentTime);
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

function playTone(
  freq,
  duration,
  { type = 'sine', gain = 0.2, delay = 0, freqEnd = null, attack = 0.008 } = {}
) {
  runWhenReady((ctx, bus) => {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const vol = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    const safeAttack = Math.min(attack, duration * 0.35);
    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(gain, now + safeAttack);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(vol);
    vol.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.025);
  });
}

function playNoiseBurst(
  duration,
  { freq = 1800, q = 1.2, gain = 0.24, delay = 0, type = 'bandpass' } = {}
) {
  runWhenReady((ctx, bus) => {
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = type;
    const now = ctx.currentTime + delay;
    filter.frequency.setValueAtTime(freq, now);
    filter.Q.setValueAtTime(q, now);

    const vol = ctx.createGain();
    vol.gain.setValueAtTime(gain, now);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(vol);
    vol.connect(bus);
    src.start(now);
    src.stop(now + duration + 0.025);
  });
}

// Warm glass/table confirmation chime played right after unlocking audio
export function playStartChime() {
  playTone(587.33, 0.18, { type: 'sine', gain: 0.24, delay: 0, attack: 0.005 });
  playTone(880, 0.26, { type: 'triangle', gain: 0.22, delay: 0.06, attack: 0.005 });
}

// Bill folder slam onto marble table (sub thud + phone-speaker mid punch + crisp paper slap)
export function playBillSlam() {
  playTone(80, 0.32, { type: 'sine', gain: 0.58, freqEnd: 40, attack: 0.004 });
  playTone(155, 0.22, { type: 'triangle', gain: 0.28, freqEnd: 68, attack: 0.004 });
  playNoiseBurst(0.11, { freq: 1250, q: 1.0, gain: 0.42, type: 'bandpass' });
  playNoiseBurst(0.07, { freq: 2800, q: 0.8, gain: 0.16, type: 'highpass', delay: 0.01 });
}

// Crisp Ace Attorney-style character typewriter blips
const CHAR_PITCH_MAP = {
  bianca: { min: 790, max: 870, type: 'triangle', gain: 0.24, duration: 0.052 },
  yoyo: { min: 860, max: 940, type: 'triangle', gain: 0.24, duration: 0.05 },
  ceci: { min: 680, max: 750, type: 'triangle', gain: 0.24, duration: 0.052, glintFreq: 1380 },
  queena: { min: 620, max: 680, type: 'triangle', gain: 0.23, duration: 0.052 },
  jayden: { min: 420, max: 470, type: 'triangle', gain: 0.25, duration: 0.052 },
  hayden: { min: 255, max: 295, type: 'triangle', gain: 0.27, duration: 0.054, harmonicFreq: 530, harmonicGain: 0.09 },
  bosco: { min: 185, max: 220, type: 'triangle', gain: 0.28, duration: 0.056, harmonicFreq: 390, harmonicGain: 0.1 },
  narrator: { min: 510, max: 550, type: 'sine', gain: 0.18, duration: 0.042 },
};

export function playCharTypingTick(charId = 'narrator') {
  const cfg = CHAR_PITCH_MAP[charId] || CHAR_PITCH_MAP.narrator;
  const freq = cfg.min + Math.random() * (cfg.max - cfg.min);
  playTone(freq, cfg.duration, { type: cfg.type, gain: cfg.gain, attack: 0.004 });
  if (cfg.glintFreq) {
    playTone(cfg.glintFreq + Math.random() * 60, 0.035, { type: 'sine', gain: 0.06, attack: 0.003 });
  }
  if (cfg.harmonicFreq) {
    playTone(cfg.harmonicFreq + Math.random() * 25, 0.042, {
      type: 'sine',
      gain: cfg.harmonicGain,
      attack: 0.004,
    });
  }
}

export function playTypingTick() {
  playCharTypingTick('narrator');
}

export function playCutinSlash(index = 0) {
  playNoiseBurst(0.13, { freq: 1600 + (index % 5) * 180, q: 1.5, gain: 0.24, type: 'bandpass' });
  playTone(340 + (index % 3) * 40, 0.09, { type: 'sine', gain: 0.14, freqEnd: 880, attack: 0.005 });
}

export function playWhatsAppDing() {
  playTone(880, 0.11, { type: 'triangle', gain: 0.26, delay: 0, attack: 0.005 });
  playTone(1174.66, 0.22, { type: 'sine', gain: 0.3, delay: 0.085, attack: 0.005 });
}

export function playMessageSent() {
  playTone(440, 0.1, { type: 'sine', gain: 0.24, freqEnd: 1080, attack: 0.005 });
  playNoiseBurst(0.08, { freq: 2400, q: 1.4, gain: 0.14, type: 'bandpass' });
}

export function playGlassCrack() {
  playNoiseBurst(0.26, { freq: 3400, q: 0.9, gain: 0.44, type: 'highpass' });
  playNoiseBurst(0.2, { freq: 1800, q: 2.0, gain: 0.3, delay: 0.04 });
  playTone(2480, 0.36, { type: 'sawtooth', gain: 0.14, freqEnd: 410, attack: 0.004 });
  playTone(1360, 0.42, { type: 'triangle', gain: 0.16, delay: 0.03, freqEnd: 220, attack: 0.005 });
  playTone(125, 0.38, { type: 'sine', gain: 0.36, freqEnd: 52, attack: 0.005 });
}

export function playPayMeCoin() {
  playTone(987.77, 0.14, { type: 'sine', gain: 0.28, delay: 0, attack: 0.005 });
  playTone(1318.51, 0.28, { type: 'triangle', gain: 0.3, delay: 0.09, attack: 0.005 });
  playTone(1975.53, 0.24, { type: 'sine', gain: 0.18, delay: 0.14, attack: 0.005 });
}

export function playQteAlarm() {
  playTone(760, 0.12, { type: 'square', gain: 0.16, freqEnd: 620, attack: 0.004 });
  playTone(520, 0.11, { type: 'sawtooth', gain: 0.14, delay: 0.12, freqEnd: 440, attack: 0.004 });
}

export function playChiliSizzle() {
  playNoiseBurst(0.32, { freq: 2600, q: 0.7, gain: 0.28, type: 'bandpass' });
  playTone(185, 0.16, { type: 'sine', gain: 0.18, freqEnd: 95 });
}

export function playSnapCharge(progress) {
  const freq = 160 + progress * 480;
  playTone(freq, 0.09, { type: 'sawtooth', gain: 0.08 + progress * 0.1, attack: 0.004 });
}

export function playHeartbeatBeat() {
  if (muted) return;
  playTone(62, 0.17, { type: 'sine', gain: 0.38, freqEnd: 38, attack: 0.006 });
  playTone(124, 0.15, { type: 'triangle', gain: 0.16, freqEnd: 76, attack: 0.006 });
  playTone(54, 0.19, { type: 'sine', gain: 0.28, delay: 0.18, freqEnd: 34, attack: 0.006 });
  playTone(108, 0.16, { type: 'triangle', gain: 0.12, delay: 0.18, freqEnd: 68, attack: 0.006 });
}

export function playSwooshPop(index = 0) {
  const base = 360 + (index % 5) * 90;
  playTone(base, 0.12, { type: 'sine', gain: 0.18, freqEnd: base * 1.9, attack: 0.005 });
  playNoiseBurst(0.11, { freq: 1400 + index * 240, q: 1.4, gain: 0.18, delay: 0.01 });
}

// Authentic HK POS terminal crisp 2400Hz beep
export function playPosBeep() {
  playTone(2400, 0.24, { type: 'sine', gain: 0.38, delay: 0, attack: 0.004 });
  playTone(2400, 0.22, { type: 'triangle', gain: 0.12, delay: 0, attack: 0.004 });
  vibrate(40);
}

export function playReceiptPrint() {
  for (let i = 0; i < 5; i += 1) {
    playNoiseBurst(0.065, { freq: 2900 + i * 160, q: 2.2, gain: 0.2, delay: i * 0.105, type: 'bandpass' });
    playTone(420 + (i % 2) * 55, 0.045, { type: 'square', gain: 0.055, delay: i * 0.105, attack: 0.004 });
  }
}

export function playHeartacheThud() {
  playTone(90, 0.55, { type: 'sine', gain: 0.44, freqEnd: 32, attack: 0.006 });
  playTone(140, 0.45, { type: 'triangle', gain: 0.22, freqEnd: 58, attack: 0.006 });
  playTone(65, 0.65, { type: 'triangle', gain: 0.18, delay: 0.04, freqEnd: 28, attack: 0.008 });
  playTone(523.25, 0.32, { type: 'sine', gain: 0.12, delay: 0.02, freqEnd: 466.16, attack: 0.006 });
}

export function playFaceIdUnlock() {
  playTone(987.77, 0.09, { type: 'sine', gain: 0.22, delay: 0, attack: 0.004 });
  playTone(1318.51, 0.17, { type: 'sine', gain: 0.26, delay: 0.075, attack: 0.004 });
  playNoiseBurst(0.04, { freq: 3800, q: 2.8, gain: 0.12, delay: 0.06, type: 'highpass' });
}

export function playStampSlam() {
  playTone(145, 0.28, { type: 'sine', gain: 0.45, freqEnd: 38, attack: 0.004 });
  playTone(185, 0.22, { type: 'triangle', gain: 0.28, delay: 0.01, freqEnd: 62, attack: 0.004 });
  playNoiseBurst(0.15, { freq: 1100, q: 0.9, gain: 0.34, type: 'bandpass' });
}

export function playLeatherSlap() {
  playTone(135, 0.14, { type: 'sine', gain: 0.42, freqEnd: 52, attack: 0.004 });
  playNoiseBurst(0.095, { freq: 1050, q: 1.0, gain: 0.34, type: 'bandpass' });
}

export function playTableThud() {
  playTone(115, 0.3, { type: 'sine', gain: 0.52, freqEnd: 36, attack: 0.004 });
  playTone(160, 0.22, { type: 'triangle', gain: 0.26, delay: 0.01, freqEnd: 66, attack: 0.004 });
  playNoiseBurst(0.13, { freq: 520, q: 0.9, gain: 0.32, type: 'lowpass' });
}

export function playPhoneBuzz() {
  playTone(155, 0.18, { type: 'sawtooth', gain: 0.16, delay: 0, freqEnd: 148, attack: 0.005 });
  playTone(168, 0.18, { type: 'triangle', gain: 0.14, delay: 0, attack: 0.005 });
  playTone(155, 0.22, { type: 'sawtooth', gain: 0.16, delay: 0.25, freqEnd: 146, attack: 0.005 });
  playTone(168, 0.22, { type: 'triangle', gain: 0.14, delay: 0.25, attack: 0.005 });
}

export function playChairLeave(index = 0) {
  playNoiseBurst(0.18, { freq: 620 + index * 90, q: 2.0, gain: 0.2, delay: 0, type: 'bandpass' });
  playTone(215 + index * 32, 0.1, { type: 'triangle', gain: 0.12, delay: 0.04, freqEnd: 165 + index * 20 });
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
    runWhenReady((ctx, bus) => {
      if (muted || !currentAtmosphere.active || currentAtmosphere.chill < 80 || tinnitusOsc) return;
      try {
        tinnitusOsc = ctx.createOscillator();
        tinnitusGain = ctx.createGain();
        tinnitusOsc.type = 'sine';
        tinnitusOsc.frequency.setValueAtTime(4200, ctx.currentTime);
        tinnitusGain.gain.setValueAtTime(0.0001, ctx.currentTime);
        const targetGain = currentAtmosphere.chill >= 90 ? 0.022 : 0.014;
        tinnitusGain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 1.2);
        tinnitusOsc.connect(tinnitusGain);
        tinnitusGain.connect(bus);
        tinnitusOsc.start();
      } catch {
        tinnitusOsc = null;
        tinnitusGain = null;
      }
    });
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
