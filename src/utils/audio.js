// Pure Web Audio API synthesizer + iOS Silent-Switch Playback Bridge + haptic helper
// Strictly ZERO external audio files on disk and ZERO speechSynthesis

const MUTE_KEY = 'hell_aa_8000_muted_v2';
const LEGACY_MUTE_KEY = 'hell_aa_8000_muted_v1';

let audioCtx = null;
let masterGain = null;
let compressor = null;
let muted = false;
let heartbeatTimer = null;
let tinnitusOsc = null;
let tinnitusGain = null;
let currentAtmosphere = { chill: 0, active: false };

// Layer 2: hidden looping silent <audio playsinline> element keeps iOS in Playback category
// so the physical Ring/Silent switch does not mute Web Audio API SFX
let iosBridgeAudio = null;
let activeChimeAudio = null;
let visibilityHooked = false;
let pageHidden = false;
let silentWavUriCache = null;
let confirmChimeWavUriCache = null;

function isBackgrounded() {
  return pageHidden || (typeof document !== 'undefined' && document.hidden);
}

try {
  localStorage.removeItem(LEGACY_MUTE_KEY);
  muted = localStorage.getItem(MUTE_KEY) === '1';
} catch {
  muted = false;
}

function enablePlaybackAudioSession() {
  try {
    if (typeof navigator !== 'undefined' && navigator.audioSession) {
      navigator.audioSession.type = 'playback';
    }
  } catch {
    // Ignore unsupported Audio Session API
  }
}

function encodePcm16WavDataUri(samples, sampleRate) {
  const numSamples = samples.length;
  const dataSize = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // Mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // Byte rate
  view.setUint16(32, 2, true); // Block align
  view.setUint16(34, 16, true); // Bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return `data:audio/wav;base64,${btoa(binary)}`;
}

function getSilentWavUri() {
  if (!silentWavUriCache) {
    const sampleRate = 8000;
    const samples = new Float32Array(Math.floor(sampleRate * 0.25));
    silentWavUriCache = encodePcm16WavDataUri(samples, sampleRate);
  }
  return silentWavUriCache;
}

function getConfirmChimeWavUri() {
  if (!confirmChimeWavUriCache) {
    const sampleRate = 22050;
    const dur = 0.28;
    const total = Math.floor(sampleRate * dur);
    const samples = new Float32Array(total);
    for (let i = 0; i < total; i += 1) {
      const t = i / sampleRate;
      // Note 1: D5 (587.33Hz) sine
      let s = 0;
      if (t < 0.18) {
        const env1 = Math.min(1, t / 0.008) * Math.exp(-t * 14);
        s += Math.sin(2 * Math.PI * 587.33 * t) * 0.45 * env1;
      }
      // Note 2: A5 (880Hz) triangle-like blend starting at 0.06s
      if (t >= 0.06) {
        const t2 = t - 0.06;
        const env2 = Math.min(1, t2 / 0.008) * Math.exp(-t2 * 11);
        const phase = (880 * t2) % 1;
        const tri = 4 * Math.abs(phase - 0.5) - 1;
        s += (tri * 0.3 + Math.sin(2 * Math.PI * 880 * t2) * 0.2) * env2;
      }
      samples[i] = Math.max(-0.92, Math.min(0.92, s));
    }
    confirmChimeWavUriCache = encodePcm16WavDataUri(samples, sampleRate);
  }
  return confirmChimeWavUriCache;
}

function suspendAudioForBackground() {
  pageHidden = true;
  stopAtmosphere();
  pauseIosBridge();
  if (activeChimeAudio) {
    try {
      activeChimeAudio.pause();
      activeChimeAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeChimeAudio = null;
  }
  if (audioCtx) {
    try {
      if (masterGain) {
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.setValueAtTime(0, Math.max(audioCtx.currentTime, 0));
      }
      if (audioCtx.state === 'running') {
        audioCtx.suspend().catch(() => {});
      }
    } catch {
      // ignore
    }
  }
}

function resumeAudioFromBackground() {
  if (typeof document !== 'undefined' && document.hidden) return;
  pageHidden = false;
  if (muted) return;
  enablePlaybackAudioSession();
  if (audioCtx) {
    try {
      if (masterGain) {
        masterGain.gain.cancelScheduledValues(audioCtx.currentTime);
        masterGain.gain.setValueAtTime(1.0, Math.max(audioCtx.currentTime, 0));
      }
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().catch(() => {});
      }
    } catch {
      // ignore
    }
  }
  ensureIosBridgePlaying();
  if (currentAtmosphere.active && currentAtmosphere.chill >= 70) {
    setAtmosphere(currentAtmosphere.chill, true);
  }
}

function ensureVisibilityHook() {
  if (visibilityHooked || typeof document === 'undefined') return;
  visibilityHooked = true;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      suspendAudioForBackground();
    } else {
      resumeAudioFromBackground();
    }
  });
  if (typeof window !== 'undefined') {
    window.addEventListener('pagehide', suspendAudioForBackground);
    window.addEventListener('beforeunload', suspendAudioForBackground);
    window.addEventListener('blur', suspendAudioForBackground);
    window.addEventListener('freeze', suspendAudioForBackground);
    window.addEventListener('focus', resumeAudioFromBackground);
    window.addEventListener('pageshow', (e) => {
      if (!e.persisted || !document.hidden) {
        resumeAudioFromBackground();
      }
    });
  }
}

if (typeof document !== 'undefined') {
  ensureVisibilityHook();
}

function ensureIosBridgePlaying() {
  if (muted || isBackgrounded() || typeof window === 'undefined' || typeof document === 'undefined') return;
  ensureVisibilityHook();
  try {
    if (!iosBridgeAudio) {
      const el = document.createElement('audio');
      el.setAttribute('playsinline', '');
      el.setAttribute('webkit-playsinline', '');
      el.playsInline = true;
      el.loop = true;
      el.preload = 'auto';
      el.volume = 1;
      el.src = getSilentWavUri();
      iosBridgeAudio = el;
    }
    if (iosBridgeAudio.paused) {
      const p = iosBridgeAudio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    }
  } catch {
    // ignore HTMLAudio fallback errors
  }
}

function pauseIosBridge() {
  if (!iosBridgeAudio) return;
  try {
    iosBridgeAudio.pause();
  } catch {
    // ignore
  }
}

function playHtml5ConfirmChime() {
  if (muted || isBackgrounded() || typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    const el = new window.Audio(getConfirmChimeWavUri());
    el.setAttribute('playsinline', '');
    el.setAttribute('webkit-playsinline', '');
    el.playsInline = true;
    el.volume = 1;
    activeChimeAudio = el;
    el.addEventListener(
      'ended',
      () => {
        if (activeChimeAudio === el) activeChimeAudio = null;
      },
      { once: true }
    );
    const p = el.play();
    if (p && typeof p.catch === 'function') p.catch(() => {});
  } catch {
    // ignore HTMLAudio errors
  }
}

function getCtx() {
  if (typeof window === 'undefined') return null;
  ensureVisibilityHook();
  enablePlaybackAudioSession();
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return null;
    audioCtx = new AudioContextClass();

    masterGain = audioCtx.createGain();
    masterGain.gain.setValueAtTime(muted || isBackgrounded() ? 0 : 1.0, audioCtx.currentTime);

    compressor = audioCtx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-10, audioCtx.currentTime);
    compressor.knee.setValueAtTime(12, audioCtx.currentTime);
    compressor.ratio.setValueAtTime(5, audioCtx.currentTime);
    compressor.attack.setValueAtTime(0.003, audioCtx.currentTime);
    compressor.release.setValueAtTime(0.14, audioCtx.currentTime);

    masterGain.connect(compressor);
    compressor.connect(audioCtx.destination);
  }
  return audioCtx;
}

function runWhenReady(fn) {
  if (muted || isBackgrounded()) return;
  enablePlaybackAudioSession();
  const ctx = getCtx();
  if (!ctx || !masterGain) return;
  if (ctx.state === 'running') {
    fn(ctx, masterGain);
    return;
  }
  ctx.resume()
    .then(() => {
      if (!muted && !isBackgrounded() && ctx.state === 'running' && masterGain) {
        fn(ctx, masterGain);
      }
    })
    .catch(() => {});
}

export function resumeAudioIfNeeded() {
  if (muted || isBackgrounded()) return;
  enablePlaybackAudioSession();
  ensureIosBridgePlaying();
  if (audioCtx && audioCtx.state !== 'running') {
    audioCtx.resume().catch(() => {});
  }
}

export function unlockAudio({ playConfirm = false } = {}) {
  enablePlaybackAudioSession();
  if (!muted) {
    ensureIosBridgePlaying();
  }

  let ctx = null;
  let webAudioThrew = false;
  try {
    ctx = getCtx();
  } catch {
    webAudioThrew = true;
  }

  if (ctx) {
    if (masterGain && !muted) {
      masterGain.gain.setValueAtTime(1.0, Math.max(ctx.currentTime, 0));
    }

    let resumePromise = Promise.resolve();
    if (ctx.state !== 'running') {
      try {
        resumePromise = ctx.resume();
      } catch {
        resumePromise = Promise.resolve();
      }
    }

    // Play a 1-sample silent buffer synchronously inside user gesture to unlock WebKit audio
    try {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
    } catch {
      webAudioThrew = true;
    }

    if (playConfirm && !muted) {
      try {
        playStartChime(0.03);
      } catch {
        webAudioThrew = true;
      }
      if (ctx.state !== 'running' || webAudioThrew) {
        playHtml5ConfirmChime();
      } else {
        resumePromise.catch(() => playHtml5ConfirmChime());
      }
    }
  } else if (playConfirm && !muted) {
    playHtml5ConfirmChime();
  }
}

export function playTestSound() {
  unlockAudio({ playConfirm: false });
  if (muted) return;
  if (audioCtx && audioCtx.state === 'running') {
    try {
      playStartChime(0.02);
    } catch {
      playHtml5ConfirmChime();
    }
  } else {
    playHtml5ConfirmChime();
    if (audioCtx) {
      audioCtx.resume().catch(() => {});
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
    masterGain.gain.setValueAtTime(muted ? 0 : 1.0, Math.max(audioCtx.currentTime, 0));
  }
  if (muted) {
    stopAtmosphere();
    pauseIosBridge();
  } else {
    enablePlaybackAudioSession();
    ensureIosBridgePlaying();
    if (currentAtmosphere.active) {
      setAtmosphere(currentAtmosphere.chill, true);
    }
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
    const now = Math.max(ctx.currentTime, 0) + Math.max(delay, 0.008);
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
    const now = Math.max(ctx.currentTime, 0) + Math.max(delay, 0.008);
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
export function playStartChime(delayOffset = 0) {
  playTone(587.33, 0.18, { type: 'sine', gain: 0.26, delay: delayOffset, attack: 0.005 });
  playTone(880, 0.28, { type: 'triangle', gain: 0.24, delay: delayOffset + 0.06, attack: 0.005 });
}

// Bill folder slam onto marble table (sub thud + phone-speaker mid punch + crisp paper slap)
export function playBillSlam() {
  playTone(80, 0.32, { type: 'sine', gain: 0.58, freqEnd: 40, attack: 0.004 });
  playTone(155, 0.22, { type: 'triangle', gain: 0.28, freqEnd: 68, attack: 0.004 });
  playNoiseBurst(0.11, { freq: 1250, q: 1.0, gain: 0.42, type: 'bandpass' });
  playNoiseBurst(0.07, { freq: 2800, q: 0.8, gain: 0.16, type: 'highpass', delay: 0.01 });
}

// Expressive 2-oscillator + BiquadFilterNode vowel-formant voice engine (語氣 tune)
const CHAR_VOICE_MAP = {
  bianca: {
    baseStart: 610, baseMid: 760, baseEnd: 680,
    wave: 'sawtooth', harmonicMult: 2, harmonicGain: 0.25,
    filterType: 'bandpass', formant: 1550, q: 2.2,
    duration: 0.068, gain: 0.34, bend: 1.07,
  },
  yoyo: {
    baseStart: 690, baseMid: 790, baseEnd: 830,
    wave: 'triangle', harmonicMult: 2, harmonicGain: 0.28,
    filterType: 'bandpass', formant: 1750, q: 2.0,
    duration: 0.064, gain: 0.32, bend: 1.09,
  },
  ceci: {
    baseStart: 540, baseMid: 650, baseEnd: 680,
    wave: 'sawtooth', harmonicMult: 1.5, harmonicGain: 0.24,
    filterType: 'bandpass', formant: 1680, q: 2.6,
    duration: 0.06, gain: 0.32, bend: 1.04,
  },
  queena: {
    baseStart: 490, baseMid: 560, baseEnd: 590,
    wave: 'sawtooth', harmonicMult: 2, harmonicGain: 0.22,
    filterType: 'bandpass', formant: 1420, q: 2.1,
    duration: 0.066, gain: 0.32, bend: 1.03,
  },
  jayden: {
    baseStart: 340, baseMid: 395, baseEnd: 435,
    wave: 'sawtooth', harmonicMult: 2, harmonicGain: 0.26,
    filterType: 'bandpass', formant: 1120, q: 1.9,
    duration: 0.058, gain: 0.34, bend: 1.08,
  },
  hayden: {
    baseStart: 220, baseMid: 252, baseEnd: 265,
    wave: 'sawtooth', harmonicMult: 2, harmonicGain: 0.34,
    filterType: 'bandpass', formant: 860, q: 1.7,
    duration: 0.06, gain: 0.38, bend: 0.96,
  },
  bosco: {
    baseStart: 205, baseMid: 185, baseEnd: 158,
    wave: 'sawtooth', harmonicMult: 1.5, harmonicGain: 0.28,
    filterType: 'lowpass', formant: 720, q: 1.6,
    duration: 0.092, gain: 0.4, bend: 0.72, drunk: true,
  },
  narrator: {
    baseStart: 395, baseMid: 430, baseEnd: 445,
    wave: 'triangle', harmonicMult: 1.5, harmonicGain: 0.2,
    filterType: 'bandpass', formant: 1080, q: 1.6,
    duration: 0.056, gain: 0.26, bend: 0.99,
  },
};

export function playCharTypingTick(charId = 'narrator', charIndex = 0, totalChars = 1, fullText = '') {
  const cfg = CHAR_VOICE_MAP[charId] || CHAR_VOICE_MAP.narrator;
  const safeTotal = Math.max(1, totalChars - 1);
  const progress = Math.max(0, Math.min(1, charIndex / safeTotal));

  // Smooth 3-point intonation contour (start -> mid -> end)
  let baseFreq =
    progress < 0.5
      ? cfg.baseStart + (cfg.baseMid - cfg.baseStart) * (progress * 2)
      : cfg.baseMid + (cfg.baseEnd - cfg.baseMid) * ((progress - 0.5) * 2);

  // Subtle melodic cadence + human micro-variation
  if (charId === 'bianca') {
    baseFreq *= 1 + Math.sin(charIndex * 1.15) * 0.075;
  } else if (charId === 'ceci') {
    baseFreq *= charIndex % 2 === 0 ? 0.96 : 1.07;
  } else if (charId === 'jayden') {
    baseFreq *= 1 + progress * 0.08 + Math.sin(charIndex * 1.9) * 0.03;
  } else if (charId === 'bosco') {
    baseFreq *= 1 - progress * 0.14;
  } else {
    baseFreq *= 1 + Math.sin(charIndex * 0.9) * 0.035;
  }

  // Punctuation tone inflection
  const text = String(fullText || '');
  const trimmed = text.trim();
  const isQuestion = /[？?]$/.test(trimmed);
  const isExclaim = /[！!]$/.test(trimmed) || trimmed.includes('！');
  const hasWave = trimmed.includes('～');
  const hasEllipsis = trimmed.includes('…');

  let gainScale = 1;
  let durScale = 1;
  let bend = cfg.bend;

  if (isQuestion && charIndex >= totalChars - 3) {
    baseFreq *= 1.16;
    bend *= 1.12;
  }
  if (isExclaim) {
    baseFreq *= 1.12;
    gainScale *= 1.12;
  }
  if (hasWave) {
    baseFreq *= 1 + Math.sin(progress * Math.PI * 3) * 0.09;
    durScale *= 1.08;
  }
  if (hasEllipsis && progress > 0.45) {
    baseFreq *= 0.9;
    gainScale *= 0.86;
    durScale *= cfg.drunk ? 1.24 : 1.12;
  }

  baseFreq *= 0.97 + Math.random() * 0.06;
  const fStart = Math.max(85, baseFreq);
  const fEnd = Math.max(70, fStart * bend);
  const dur = cfg.duration * durScale;
  const formantFreq = cfg.formant * (0.9 + Math.sin(charIndex * 1.4) * 0.14);

  runWhenReady((ctx, bus) => {
    const now = Math.max(ctx.currentTime, 0) + 0.008;

    const osc1 = ctx.createOscillator();
    osc1.type = cfg.wave;
    osc1.frequency.setValueAtTime(fStart, now);
    osc1.frequency.exponentialRampToValueAtTime(fEnd, now + dur);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(fStart * cfg.harmonicMult, now);
    osc2.frequency.exponentialRampToValueAtTime(fEnd * cfg.harmonicMult, now + dur);

    const mix1 = ctx.createGain();
    mix1.gain.setValueAtTime(0.75, now);
    const mix2 = ctx.createGain();
    mix2.gain.setValueAtTime(cfg.harmonicGain, now);

    const filter = ctx.createBiquadFilter();
    filter.type = cfg.filterType;
    filter.frequency.setValueAtTime(formantFreq, now);
    if (cfg.drunk) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(360, formantFreq * 0.68), now + dur);
    }
    filter.Q.setValueAtTime(cfg.q, now);

    const env = ctx.createGain();
    const peak = Math.min(0.65, cfg.gain * gainScale);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peak, now + 0.007);
    env.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(mix1);
    osc2.connect(mix2);
    mix1.connect(filter);
    mix2.connect(filter);
    filter.connect(env);
    env.connect(bus);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.025);
    osc2.stop(now + dur + 0.025);
  });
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

// Deep, heavy sub-bass cinematic nuke boom (zero high-pitch screech, warm phone-speaker punch)
export function playGlassCrack() {
  playTone(88, 0.78, { type: 'sine', gain: 0.62, freqEnd: 28, attack: 0.008 });
  playTone(142, 0.56, { type: 'triangle', gain: 0.36, freqEnd: 44, attack: 0.006 });
  playTone(68, 0.85, { type: 'sine', gain: 0.42, delay: 0.05, freqEnd: 24, attack: 0.015 });
  playNoiseBurst(0.62, { freq: 260, q: 0.7, gain: 0.44, type: 'lowpass' });
  playNoiseBurst(0.45, { freq: 180, q: 0.9, gain: 0.3, delay: 0.06, type: 'lowpass' });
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
  const freq = 140 + progress * 240;
  playTone(freq, 0.09, { type: 'triangle', gain: 0.07 + progress * 0.07, attack: 0.005 });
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

// Bright crystalline champagne glass clink for the celebration toast
export function playCelebrationClink() {
  playTone(1760, 0.26, { type: 'sine', gain: 0.22, delay: 0, attack: 0.003 });
  playTone(2637, 0.26, { type: 'triangle', gain: 0.16, delay: 0.025, attack: 0.003 });
  playTone(3520, 0.26, { type: 'sine', gain: 0.12, delay: 0.05, attack: 0.003 });
}

// Crisp dual-click iPhone/camera shutter snap for IG food photos & OOTD flashes
export function playCameraFlash() {
  playNoiseBurst(0.035, { freq: 3200, q: 1.8, gain: 0.28, delay: 0, type: 'highpass' });
  playNoiseBurst(0.035, { freq: 1900, q: 1.4, gain: 0.28, delay: 0.055, type: 'bandpass' });
}

// Crisp tactile UI click for choice pills and tap-to-advance
export function playUiTap() {
  playTone(660, 0.045, { type: 'sine', gain: 0.16, freqEnd: 880, attack: 0.004 });
}

// Eerie hollow room drop + cool air whoosh for empty-table silence
export function playColdSilenceDrop() {
  playTone(140, 0.55, { type: 'sine', gain: 0.36, freqEnd: 52, attack: 0.008 });
  playNoiseBurst(0.48, { freq: 780, q: 1.1, gain: 0.18, type: 'bandpass', delay: 0.03 });
}

// Nervous tick + paper-card rustle while dragging the trembling card
export function playHandTrembleTick() {
  playTone(280, 0.03, { type: 'triangle', gain: 0.12, attack: 0.003 });
  playNoiseBurst(0.025, { freq: 1800, q: 1.4, gain: 0.1, type: 'bandpass' });
}

// Moody midnight piano-like chime when entering the 15 分鐘後 • 23:30 intertitle
export function playTimeBridgeChime() {
  playTone(440, 0.5, { type: 'sine', gain: 0.2, delay: 0, attack: 0.006 });
  playTone(659.25, 0.5, { type: 'triangle', gain: 0.14, delay: 0.04, attack: 0.006 });
}

// Smooth gentle airplane takeoff white-noise sweep for Ending ④ (non-piercing)
export function playPlaneTakeoff() {
  runWhenReady((ctx, bus) => {
    const duration = 1.15;
    const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const now = Math.max(ctx.currentTime, 0) + 0.01;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.setValueAtTime(1.1, now);
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(920, now + duration);

    const vol = ctx.createGain();
    vol.gain.setValueAtTime(0.0001, now);
    vol.gain.linearRampToValueAtTime(0.16, now + 0.25);
    vol.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    src.connect(filter);
    filter.connect(vol);
    vol.connect(bus);
    src.start(now);
    src.stop(now + duration + 0.03);
  });
  playTone(130, 1.1, { type: 'sine', gain: 0.1, freqEnd: 240, attack: 0.18 });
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
  if (muted || !active || chillPercent < 70 || isBackgrounded()) {
    stopAtmosphere();
    return;
  }

  const intervalMs = chillPercent >= 85 ? 880 : 1200;
  if (heartbeatTimer) {
    clearInterval(heartbeatTimer);
  }
  heartbeatTimer = setInterval(() => {
    if (!muted && !isBackgrounded() && currentAtmosphere.active && currentAtmosphere.chill >= 70) {
      playHeartbeatBeat();
    }
  }, intervalMs);

  // Subtle high-pitch tinnitus only when chill >= 80
  if (chillPercent >= 80) {
    runWhenReady((ctx, bus) => {
      if (muted || isBackgrounded() || !currentAtmosphere.active || currentAtmosphere.chill < 80 || tinnitusOsc) return;
      try {
        tinnitusOsc = ctx.createOscillator();
        tinnitusGain = ctx.createGain();
        tinnitusOsc.type = 'sine';
        tinnitusOsc.frequency.setValueAtTime(2400, Math.max(ctx.currentTime, 0));
        tinnitusGain.gain.setValueAtTime(0.0001, Math.max(ctx.currentTime, 0));
        const targetGain = currentAtmosphere.chill >= 90 ? 0.006 : 0.004;
        tinnitusGain.gain.linearRampToValueAtTime(targetGain, Math.max(ctx.currentTime, 0) + 1.2);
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
  suspendAudioForBackground();
}
