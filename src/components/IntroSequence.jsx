import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Lock,
  LockOpen,
  MessageCircle,
  Send,
  Share2,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { CharacterAvatar, EvidencePhoto } from './CharacterAvatar';
import { shareGameLink } from '../utils/share';
import {
  playBillSlam,
  playCameraFlash,
  playCelebrationClink,
  playChairLeave,
  playCharTypingTick,
  playColdSilenceDrop,
  playCutinSlash,
  playFaceIdUnlock,
  playHandTrembleTick,
  playHeartacheThud,
  playHeartbeatBeat,
  playMessageSent,
  playPhoneBuzz,
  playPosBeep,
  playTableThud,
  playTestSound,
  playTimeBridgeChime,
  playUiTap,
  playWhatsAppDing,
  setMuted,
  unlockAudio,
  vibrate,
} from '../utils/audio';

const INTRO_ASSET_URLS = [
  '/assets/intro/bg_vip_room.webp',
  '/assets/intro/pov_waiter_pos.webp',
  '/assets/intro/cutin_bianca.webp',
  '/assets/intro/cutin_hayden.webp',
  '/assets/intro/cutin_jayden_yoyo.webp',
  '/assets/intro/cutin_ceci_queena.webp',
  '/assets/intro/cutin_bosco.webp',
  '/assets/intro/pov_hand_card.webp',
];

const PRELOAD_CACHE = new Map();

const OPENING_CHOICES = [
  {
    id: 'polite',
    title: '😇 客氣和平開場',
    text: '今晚好開心呀大家❤️ 頭先埋單啱啱好 $8,000，除返開每人 $1,000 齊頭～得閒 PayMe 我就得啦唔急嘅 😊',
    peaceDelta: 2,
    chillDelta: 4,
  },
  {
    id: 'direct',
    title: '😎 爽快直接開場',
    text: '大家安全返到屋企未？今晚總數 $8,000，每人 $1,000 齊頭，張單放喺上面，PayMe Link 擺呢度啦 🙏',
    peaceDelta: -2,
    chillDelta: 0,
  },
];

const PRE_CHAT_HISTORY = [
  {
    id: 'intro_bianca_selfie',
    sender: 'bianca',
    time: '22:48',
    type: 'image',
    evidenceType: 'vip_selfie',
    text: '今晚太開心啦 love u all ❤️ 多謝大家幫我慶祝升職 ✨🥂',
  },
  {
    id: 'intro_ceci_reply',
    sender: 'ceci',
    time: '22:51',
    text: 'Queen Bianca 實至名歸啦！！以後記得帶挈我哋 💕💕',
  },
  {
    id: 'intro_quiet_div',
    type: 'system',
    text: '23:30 · 離開餐廳後，群組一片寂靜……',
  },
];

// 5 permanently mounted transparent WebP cutouts seated behind the curved marble table rim
const SEATS = [
  {
    id: 'hayden',
    img: '/assets/intro/cutin_hayden.webp',
    alt: 'Hayden',
    color: '#60a5fa',
    posStyle: { left: '-7%', bottom: '41%', width: '47%' },
    focusTransform: 'translate3d(38%, -12px, 55px) scale(1.36)',
    exitTransform: 'translate3d(-115%, -38px, -25px) scale(0.82)',
    idleDelay: '0.2s',
  },
  {
    id: 'ceci_queena',
    img: '/assets/intro/cutin_ceci_queena.webp',
    alt: 'Ceci & Queena',
    color: '#4ade80',
    posStyle: { left: '7%', bottom: '43%', width: '53%' },
    focusTransform: 'translate3d(20%, -14px, 55px) scale(1.34)',
    exitTransform: 'translate3d(-108%, -40px, -25px) scale(0.82)',
    idleDelay: '0.9s',
  },
  {
    id: 'bianca',
    img: '/assets/intro/cutin_bianca.webp',
    alt: 'Bianca',
    color: '#f472b6',
    posStyle: { left: '26.5%', bottom: '40%', width: '47%' },
    focusTransform: 'translate3d(0%, -14px, 55px) scale(1.36)',
    exitTransform: 'translate3d(125%, -38px, -25px) scale(0.82)',
    idleDelay: '0s',
  },
  {
    id: 'jayden_yoyo',
    img: '/assets/intro/cutin_jayden_yoyo.webp',
    alt: 'Jayden & Yoyo',
    color: '#fb923c',
    posStyle: { right: '2%', bottom: '42%', width: '53%' },
    focusTransform: 'translate3d(-20%, -14px, 55px) scale(1.34)',
    exitTransform: 'translate3d(112%, -38px, -25px) scale(0.82)',
    idleDelay: '0.5s',
  },
  {
    id: 'bosco',
    img: '/assets/intro/cutin_bosco.webp',
    alt: 'Bosco',
    color: '#38bdf8',
    posStyle: { right: '-7%', bottom: '35%', width: '47%' },
    focusTransform: 'translate3d(-34%, -14px, 55px) scale(1.34)',
    exitTransform: 'translate3d(16px, 66px, 18px) rotate(21deg) scale(0.95)',
    slumpTransform: 'translate3d(12px, 58px, 14px) rotate(22deg) scale(0.92)',
    idleDelay: '1.2s',
  },
];

// Single linear state array — structurally impossible to stall or freeze between steps
const INTRO_STEPS = [
  {
    id: 's0_toast',
    hud: '21:00 • 慶功入席',
    kind: 'narration',
    textPos: 'below_faces',
    text: '今晚幫 Bianca 慶祝升職，8 個「Besties」訂咗銅鑼灣高空 VIP 房打邊爐。',
    audioChar: 'narrator',
    fx: 'celebration',
    focusSeat: null,
    fledSeats: [],
    cam: { rx: 1, ry: 0, tx: 0, ty: 0, scale: 1.04 },
  },
  {
    id: 's1_feast',
    hud: '22:15 • 瘋狂點菜打卡',
    kind: 'narration',
    textPos: 'below_faces',
    text: '和牛、象拔蚌、十四代樣樣叫齊……全場氣氛 High 到爆，冇人理張單幾多錢。',
    audioChar: 'narrator',
    fx: 'feast_flash',
    focusSeat: null,
    fledSeats: [],
    cam: { rx: 2, ry: -6, tx: -14, ty: 0, scale: 1.1 },
  },
  {
    id: 's2_bill',
    hud: '23:15 • 侍應拎單入房',
    kind: 'narration',
    textPos: 'below_faces',
    text: '食到 23:15，侍應微笑拎住張 $8,000 單行入嚟——全場眼神即刻閃縮……',
    audioChar: 'narrator',
    fx: 'bill_slam',
    focusSeat: null,
    fledSeats: [],
    cam: { rx: -3, ry: 0, tx: 0, ty: 6, scale: 1.14 },
  },
  {
    id: 's3_bianca',
    hud: '23:16 • 全員散水 (1/5)',
    kind: 'dialogue',
    badge: 'Bianca｜升職壽星 • 藉口閃人',
    speaker: 'Bianca (升職壽星🎂)',
    color: '#f472b6',
    text: '哎呀我去補個妝先～💅',
    audioChar: 'bianca',
    fx: 'bianca_sparkle',
    focusSeat: 'bianca',
    fledSeats: [],
    cam: { rx: 1, ry: 0, tx: 0, ty: 0, scale: 1.18 },
  },
  {
    id: 's4_hayden',
    hud: '23:16 • 全員散水 (2/5)',
    kind: 'dialogue',
    badge: 'Hayden｜金融 Bro • 扮忙逃走',
    speaker: 'Hayden (金融Bro🥩)',
    color: '#60a5fa',
    text: '喂老細搵我聽個 call！📱',
    audioChar: 'hayden',
    fx: 'hayden_glint',
    focusSeat: 'hayden',
    fledSeats: ['bianca'],
    cam: { rx: 1, ry: 8, tx: 28, ty: 0, scale: 1.18 },
  },
  {
    id: 's5_couple',
    hud: '23:16 • 全員散水 (3/5)',
    kind: 'dialogue',
    badge: 'Jayden & Yoyo｜空降情侶 • 雙雙開溜',
    speaker: 'Jayden & Yoyo',
    color: '#fb923c',
    text: '我哋落樓攞車先！🚗',
    audioChar: 'jayden',
    fx: 'couple_dash',
    focusSeat: 'jayden_yoyo',
    fledSeats: ['bianca', 'hayden'],
    cam: { rx: 1, ry: -8, tx: -26, ty: 0, scale: 1.18 },
  },
  {
    id: 's6_girls',
    hud: '23:16 • 全員散水 (4/5)',
    kind: 'dialogue',
    badge: 'Ceci & Queena｜偽閨蜜組 • 趁機走佬',
    speaker: 'Ceci & Queena',
    color: '#4ade80',
    text: '去鏡前影埋張 OOTD！📸',
    audioChar: 'ceci',
    fx: 'ootd_flash',
    focusSeat: 'ceci_queena',
    fledSeats: ['bianca', 'hayden', 'jayden_yoyo'],
    cam: { rx: 1, ry: 6, tx: 20, ty: 0, scale: 1.18 },
  },
  {
    id: 's7_bosco',
    hud: '23:16 • 全員散水 (5/5)',
    kind: 'dialogue',
    badge: 'Bosco｜扮醉大爺 • 就地斷片',
    speaker: 'Bosco (扮醉大爺🍺)',
    color: '#38bdf8',
    text: '唔…我仲飲得……Zzz 🍺',
    audioChar: 'bosco',
    fx: 'bosco_crash',
    focusSeat: 'bosco',
    fledSeats: ['bianca', 'hayden', 'jayden_yoyo', 'ceci_queena'],
    cam: { rx: 0, ry: -7, tx: -20, ty: 0, scale: 1.18 },
  },
  {
    id: 's8_silence',
    hud: '23:17 • 全場死寂',
    kind: 'narration',
    textPos: 'center',
    text: '……轉眼間對面 6 張凳空晒，得返你一個坐定定。',
    audioChar: 'narrator',
    fx: 'silence_cold',
    focusSeat: null,
    fledSeats: ['bianca', 'hayden', 'jayden_yoyo', 'ceci_queena'],
    cam: { rx: 0, ry: 0, tx: 0, ty: 0, scale: 1.0 },
  },
];

const CONFETTI_PIECES = [
  { left: '8%', color: '#fbbf24', delay: '0s', dur: '3.8s', rot: '18deg', w: 7, h: 12 },
  { left: '16%', color: '#f472b6', delay: '0.6s', dur: '4.3s', rot: '-25deg', w: 6, h: 10 },
  { left: '25%', color: '#fde047', delay: '1.2s', dur: '3.6s', rot: '42deg', w: 8, h: 8 },
  { left: '34%', color: '#fef3c7', delay: '0.3s', dur: '4.6s', rot: '-12deg', w: 5, h: 11 },
  { left: '44%', color: '#f9a8d4', delay: '1.7s', dur: '4.1s', rot: '30deg', w: 7, h: 10 },
  { left: '53%', color: '#fbbf24', delay: '0.9s', dur: '3.9s', rot: '-38deg', w: 8, h: 12 },
  { left: '62%', color: '#fde68a', delay: '2.0s', dur: '4.4s', rot: '15deg', w: 6, h: 9 },
  { left: '71%', color: '#fb7185', delay: '0.4s', dur: '3.7s', rot: '50deg', w: 7, h: 11 },
  { left: '80%', color: '#facc15', delay: '1.4s', dur: '4.2s', rot: '-20deg', w: 6, h: 10 },
  { left: '89%', color: '#fbcfe8', delay: '0.8s', dur: '4.5s', rot: '28deg', w: 7, h: 9 },
  { left: '21%', color: '#38bdf8', delay: '2.2s', dur: '4.0s', rot: '-42deg', w: 5, h: 9 },
  { left: '68%', color: '#fcd34d', delay: '1.1s', dur: '3.5s', rot: '33deg', w: 6, h: 11 },
];

const ORDER_TAGS = [
  { label: '🥩 A5 和牛 +$1,880', pos: 'left-3 top-[22%]', color: '#f87171', delay: '0.08s' },
  { label: '🐚 象拔蚌 +$1,376', pos: 'right-3 top-[24%]', color: '#38bdf8', delay: '0.26s' },
  { label: '🍶 十四代 +$1,540', pos: 'left-4 bottom-[13%]', color: '#fbbf24', delay: '0.44s' },
  { label: '🎂 切餅開瓶 +$550', pos: 'right-4 bottom-[13%]', color: '#f472b6', delay: '0.62s' },
];

const TITLE_SPARKLES = [
  { left: '14%', bottom: '28%', size: 5, color: 'rgba(251, 191, 36, 0.78)', delay: '0s', dur: '4.6s' },
  { left: '28%', bottom: '18%', size: 4, color: 'rgba(251, 113, 133, 0.68)', delay: '1.1s', dur: '5.2s' },
  { left: '46%', bottom: '24%', size: 6, color: 'rgba(253, 224, 71, 0.7)', delay: '0.5s', dur: '4.3s' },
  { left: '63%', bottom: '20%', size: 4, color: 'rgba(251, 146, 60, 0.75)', delay: '1.8s', dur: '5.4s' },
  { left: '78%', bottom: '26%', size: 5, color: 'rgba(244, 114, 182, 0.65)', delay: '2.4s', dur: '4.9s' },
  { left: '88%', bottom: '14%', size: 4, color: 'rgba(251, 191, 36, 0.65)', delay: '0.9s', dur: '5.7s' },
];

const POS_GUIDE_LINE = '侍應微笑望住你，部卡機已經遞到埋嚟……';
const TIME_BRIDGE_LINE = '15 分鐘後 • 23:30 返到屋企，依然零人主動提夾錢……';

function shouldTickForChar(ch) {
  if (!ch) return false;
  return !/[\s…～！、，。·•?!.,\-\u200d\ufe0f]/u.test(ch) && !/\p{Extended_Pictographic}/u.test(ch);
}

function buildSentIntroMsg(choice, ticks = 'blue') {
  return {
    id: 'intro_player_first_msg',
    sender: 'you',
    time: '23:30',
    type: 'image',
    evidenceType: 'receipt_thumb',
    text: choice.text,
    ticks,
  };
}

export default function IntroSequence({
  onComplete,
  unlockedCount = 0,
  onOpenGallery,
  muted = false,
  onToggleMute,
  onEnableAudio,
}) {
  // 'title' | 'story' | 'pos_tap' | 'phone_zoom' | 'time_bridge' | 'lockscreen' | 'first_message'
  const [stage, setStage] = useState('title');
  const [titleExiting, setTitleExiting] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [assetsReady, setAssetsReady] = useState(false);
  const [testSoundOk, setTestSoundOk] = useState(false);
  const [shareFeedback, setShareFeedback] = useState('');

  const [typedText, setTypedText] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const [boscoSlumped, setBoscoSlumped] = useState(false);
  const [shakeTick, setShakeTick] = useState(0);
  const [microShake, setMicroShake] = useState(false);
  const [flashBurstKey, setFlashBurstKey] = useState(0);
  const [odometerValue, setOdometerValue] = useState(0);

  // POS interactive stage
  const [handRaised, setHandRaised] = useState(false);
  const [approved, setApproved] = useState(false);
  const [bankSmsVisible, setBankSmsVisible] = useState(false);
  const [posCanContinue, setPosCanContinue] = useState(false);
  const [nfcRipple, setNfcRipple] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef(0);
  const draggedEnoughRef = useRef(false);

  // Endings into WhatsApp
  const [phoneBuzzing, setPhoneBuzzing] = useState(false);
  const [faceUnlocked, setFaceUnlocked] = useState(false);
  const [lockSliding, setLockSliding] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(OPENING_CHOICES[0]);
  const [sentStage, setSentStage] = useState('idle'); // 'idle' | 'gray' | 'blue_typing'

  const typingIntervalRef = useRef(null);
  const typingTargetRef = useRef('');
  const boscoSlumpedRef = useRef(false);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const selectedChoiceRef = useRef(selectedChoice);
  const lastTrembleTickRef = useRef(0);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    selectedChoiceRef.current = selectedChoice;
  }, [selectedChoice]);

  const stopTypingInterval = useCallback(() => {
    if (typingIntervalRef.current) {
      clearInterval(typingIntervalRef.current);
      typingIntervalRef.current = null;
    }
  }, []);

  const completeTypingImmediately = useCallback(() => {
    stopTypingInterval();
    if (typingTargetRef.current) {
      setTypedText(typingTargetRef.current);
    }
    setTypingDone(true);
  }, [stopTypingInterval]);

  const triggerShake = useCallback(() => {
    setShakeTick((t) => t + 1);
  }, []);

  // Self-contained microShake cleanup (never gets stuck on rapid taps!)
  useEffect(() => {
    if (shakeTick === 0) return undefined;
    setMicroShake(true);
    const id = setTimeout(() => setMicroShake(false), 320);
    return () => clearTimeout(id);
  }, [shakeTick]);

  // Self-contained testSoundOk reset
  useEffect(() => {
    if (!testSoundOk) return undefined;
    const id = setTimeout(() => setTestSoundOk(false), 1800);
    return () => clearTimeout(id);
  }, [testSoundOk]);

  // Cleanup typing interval on unmount
  useEffect(() => () => stopTypingInterval(), [stopTypingInterval]);

  // Preload & decode all 8 compressed WebP assets immediately
  useEffect(() => {
    let cancelled = false;
    const decodeJobs = INTRO_ASSET_URLS.map((url) => {
      let img = PRELOAD_CACHE.get(url);
      if (!img) {
        img = new window.Image();
        img.decoding = 'async';
        img.src = url;
        PRELOAD_CACHE.set(url, img);
      }
      if (typeof img.decode === 'function') {
        return img.decode().catch(() => {});
      }
      return new Promise((resolve) => {
        if (img.complete) {
          resolve();
          return;
        }
        img.onload = () => resolve();
        img.onerror = () => resolve();
      });
    });

    Promise.all(decodeJobs).then(() => {
      if (!cancelled) setAssetsReady(true);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  // Clean isolated title exit transition
  useEffect(() => {
    if (!titleExiting || stage !== 'title') return undefined;
    const id = setTimeout(() => {
      setTitleExiting(false);
      setStepIdx(0);
      setStage('story');
    }, 260);
    return () => clearTimeout(id);
  }, [titleExiting, stage]);

  const activeStep = stage === 'story' ? INTRO_STEPS[stepIdx] || INTRO_STEPS[0] : null;

  // Reusable Ace Attorney-style typewriter driver (NO auto-advance!)
  useEffect(() => {
    let target = '';
    let charVoice = 'narrator';
    let stepMs = 40;

    if (stage === 'story' && activeStep) {
      target = activeStep.text;
      charVoice = activeStep.audioChar;
      stepMs = activeStep.kind === 'dialogue' ? 38 : 42;
    } else if (stage === 'pos_tap' && !approved) {
      target = POS_GUIDE_LINE;
      charVoice = 'narrator';
      stepMs = 38;
    } else if (stage === 'time_bridge') {
      target = TIME_BRIDGE_LINE;
      charVoice = 'narrator';
      stepMs = 42;
    }

    stopTypingInterval();
    typingTargetRef.current = target;
    setTypingDone(false);

    if (!target) {
      setTypedText('');
      return undefined;
    }

    const chars = Array.from(target);
    let i = 0;
    setTypedText('');
    typingIntervalRef.current = setInterval(() => {
      i += 1;
      const ch = chars[i - 1];
      setTypedText(chars.slice(0, i).join(''));
      if (shouldTickForChar(ch)) {
        playCharTypingTick(charVoice, i - 1, chars.length, target);
      }
      if (i >= chars.length) {
        stopTypingInterval();
        setTypingDone(true);
      }
    }, stepMs);

    return () => stopTypingInterval();
  }, [stage, stepIdx, activeStep, approved, stopTypingInterval]);

  const triggerBoscoSlump = useCallback(() => {
    if (boscoSlumpedRef.current) return;
    boscoSlumpedRef.current = true;
    setBoscoSlumped(true);
    triggerShake();
    playTableThud();
    vibrate([60, 30, 80]);
  }, [triggerShake]);

  // Isolated per-step SFX & visual FX (each effect owns ONLY its own local timers!)
  useEffect(() => {
    if (stage !== 'story' || !activeStep) return undefined;
    const ids = [];

    if (activeStep.fx === 'celebration') {
      playCelebrationClink();
      ids.push(setTimeout(() => playCelebrationClink(), 620));
    } else if (activeStep.fx === 'feast_flash') {
      playCameraFlash();
      setFlashBurstKey((k) => k + 1);
      ids.push(
        setTimeout(() => {
          playCameraFlash();
          setFlashBurstKey((k) => k + 1);
        }, 480)
      );

      let rafId = null;
      const start = performance.now();
      const tick = (now) => {
        const p = Math.min(1, (now - start) / 1000);
        const eased = 1 - Math.pow(1 - p, 3);
        setOdometerValue(Math.round(eased * 8000));
        if (p < 1) rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
      return () => {
        ids.forEach((id) => clearTimeout(id));
        if (rafId) cancelAnimationFrame(rafId);
      };
    } else if (activeStep.fx === 'bill_slam') {
      playBillSlam();
      triggerShake();
      vibrate(60);
    } else if (activeStep.fx === 'bianca_sparkle') {
      playCutinSlash(0);
    } else if (activeStep.fx === 'hayden_glint') {
      playCutinSlash(1);
    } else if (activeStep.fx === 'couple_dash') {
      playCutinSlash(2);
    } else if (activeStep.fx === 'ootd_flash') {
      playCutinSlash(3);
      ids.push(
        setTimeout(() => {
          playCameraFlash();
          setFlashBurstKey((k) => k + 1);
        }, 120)
      );
      ids.push(
        setTimeout(() => {
          playCameraFlash();
          setFlashBurstKey((k) => k + 1);
        }, 520)
      );
    } else if (activeStep.fx === 'bosco_crash') {
      boscoSlumpedRef.current = false;
      setBoscoSlumped(false);
      playCutinSlash(4);
      ids.push(setTimeout(() => triggerBoscoSlump(), 950));
    } else if (activeStep.fx === 'silence_cold') {
      boscoSlumpedRef.current = true;
      setBoscoSlumped(true);
      playColdSilenceDrop();
    }

    return () => {
      ids.forEach((id) => clearTimeout(id));
    };
  }, [stage, stepIdx, activeStep, triggerShake, triggerBoscoSlump]);

  // Isolated POS hand raise timer
  useEffect(() => {
    if (stage !== 'pos_tap') {
      setHandRaised(false);
      setPosCanContinue(false);
      return undefined;
    }
    const id = setTimeout(() => setHandRaised(true), 420);
    return () => clearTimeout(id);
  }, [stage]);

  // Tense heartbeat loop while player waits to tap card
  useEffect(() => {
    if (stage !== 'pos_tap' || approved) return undefined;
    const iv = setInterval(() => {
      playHeartbeatBeat();
    }, 1150);
    return () => clearInterval(iv);
  }, [stage, approved]);

  // Isolated post-tap Bank SMS + continue prompt timers
  useEffect(() => {
    if (stage !== 'pos_tap' || !approved) return undefined;
    const ids = [
      setTimeout(() => {
        setBankSmsVisible(true);
        playHeartacheThud();
        vibrate(110);
      }, 300),
      setTimeout(() => {
        setPosCanContinue(true);
      }, 850),
    ];
    return () => ids.forEach((id) => clearTimeout(id));
  }, [stage, approved]);

  // Isolated 3D phone zoom timer -> time bridge
  useEffect(() => {
    if (stage !== 'phone_zoom') return undefined;
    setPhoneBuzzing(true);
    playPhoneBuzz();
    vibrate([60, 30, 80]);

    const id = setTimeout(() => {
      setPhoneBuzzing(false);
      setStage('time_bridge');
    }, 950);
    return () => clearTimeout(id);
  }, [stage]);

  // Moody midnight chime on entering time bridge intertitle
  useEffect(() => {
    if (stage !== 'time_bridge') return undefined;
    playTimeBridgeChime();
    return undefined;
  }, [stage]);

  // Subtle WhatsApp chime on arriving at calm first_message screen
  useEffect(() => {
    if (stage !== 'first_message') return undefined;
    playWhatsAppDing();
    return undefined;
  }, [stage]);

  // Isolated lock screen Face ID transition (1.35s)
  useEffect(() => {
    if (stage !== 'lockscreen') return undefined;
    const ids = [
      setTimeout(() => {
        setFaceUnlocked(true);
        playFaceIdUnlock();
        vibrate(25);
      }, 550),
      setTimeout(() => {
        setLockSliding(true);
      }, 880),
      setTimeout(() => {
        setStage('first_message');
      }, 1350),
    ];
    return () => ids.forEach((id) => clearTimeout(id));
  }, [stage]);

  // CRITICAL FIX #9: Split gray -> blue_typing and blue_typing -> onComplete into TWO isolated effects
  // so changing sentStage never cancels the onComplete handoff timer!
  useEffect(() => {
    if (stage !== 'first_message' || sentStage !== 'gray') return undefined;
    const id = setTimeout(() => {
      setSentStage('blue_typing');
      playUiTap();
      vibrate(25);
    }, 800);
    return () => clearTimeout(id);
  }, [stage, sentStage]);

  useEffect(() => {
    if (stage !== 'first_message' || sentStage !== 'blue_typing') return undefined;
    const id = setTimeout(() => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onCompleteRef.current({
        skipped: false,
        openingChoice: selectedChoiceRef.current,
        preMessages: [...PRE_CHAT_HISTORY, buildSentIntroMsg(selectedChoiceRef.current, 'blue')],
      });
    }, 650);
    return () => clearTimeout(id);
  }, [stage, sentStage]);

  // ==================== USER ACTIONS ====================
  const handleTestSoundClick = (e) => {
    e.stopPropagation();
    if (onEnableAudio) {
      onEnableAudio();
    } else {
      setMuted(false);
      playTestSound();
    }
    vibrate(18);
    setTestSoundOk(true);
  };

  const handleStartFromTitle = (e) => {
    e.stopPropagation();
    if (titleExiting) return;
    if (onEnableAudio) {
      onEnableAudio();
    } else {
      unlockAudio({ playConfirm: true });
    }
    vibrate(25);
    setTitleExiting(true);
  };

  const handleSkip = (e) => {
    e?.stopPropagation();
    if (finishedRef.current) return;
    finishedRef.current = true;
    unlockAudio();
    stopTypingInterval();
    const fallback = OPENING_CHOICES[0];
    onComplete({
      skipped: true,
      openingChoice: fallback,
      preMessages: [...PRE_CHAT_HISTORY, buildSentIntroMsg(fallback, 'blue')],
    });
  };

  const handleAdvanceTap = () => {
    unlockAudio();
    if (stage === 'story' && activeStep) {
      if (!typingDone) {
        playUiTap();
        completeTypingImmediately();
        if (activeStep.fx === 'bosco_crash') {
          triggerBoscoSlump();
        }
      } else if (stepIdx + 1 < INTRO_STEPS.length) {
        if (stepIdx >= 3 && stepIdx <= 6) {
          playChairLeave(stepIdx - 3);
        } else {
          playUiTap();
        }
        setStepIdx((i) => i + 1);
      } else {
        playUiTap();
        setStage('pos_tap');
      }
    } else if (stage === 'pos_tap' && posCanContinue) {
      playUiTap();
      setStage('phone_zoom');
    } else if (stage === 'time_bridge') {
      playUiTap();
      if (!typingDone) {
        completeTypingImmediately();
      } else {
        setStage('lockscreen');
      }
    }
  };

  const triggerCardTap = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (stage !== 'pos_tap' || approved) return;
      unlockAudio();
      stopTypingInterval();
      setApproved(true);
      setIsDragging(false);
      setDragY(-148);
      setNfcRipple(true);
      playPosBeep();
    },
    [stage, approved, stopTypingInterval]
  );

  const handlePointerDown = (e) => {
    if (stage !== 'pos_tap' || !handRaised || approved) return;
    dragStartYRef.current = e.clientY;
    draggedEnoughRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || stage !== 'pos_tap' || approved) return;
    const dy = Math.min(24, Math.max(-185, e.clientY - dragStartYRef.current));
    setDragY(dy);
    const now = performance.now();
    if (now - lastTrembleTickRef.current >= 110) {
      lastTrembleTickRef.current = now;
      playHandTrembleTick();
    }
    if (dy <= -62) {
      draggedEnoughRef.current = true;
      triggerCardTap();
    }
  };

  const handlePointerUp = () => {
    if (stage !== 'pos_tap' || approved) return;
    setIsDragging(false);
    if (dragY <= -42) {
      draggedEnoughRef.current = true;
      triggerCardTap();
    } else {
      setDragY(0);
    }
  };

  const handleCardClick = (e) => {
    e?.stopPropagation?.();
    if (!handRaised || draggedEnoughRef.current) return;
    triggerCardTap();
  };

  const handleSendFirstMessage = () => {
    if (sentStage !== 'idle' || finishedRef.current) return;
    unlockAudio();
    playMessageSent();
    vibrate(20);
    setSentStage('gray');
  };

  // ==================== DERIVED 3D CAMERA & FLAGS ====================
  const isPosStage = stage === 'pos_tap';
  const isPhoneZoom = stage === 'phone_zoom';
  const showLetterbox =
    stage !== 'title' && stage !== 'time_bridge' && stage !== 'first_message' && !lockSliding;
  const canTapStage =
    stage === 'story' || (stage === 'pos_tap' && posCanContinue) || stage === 'time_bridge';

  const cam = (() => {
    if (stage === 'title') return { rx: 1, ry: 0, tx: 0, ty: 0, scale: 1.03 };
    if (stage === 'story' && activeStep) return activeStep.cam;
    if (stage === 'pos_tap') return { rx: 4, ry: 0, tx: 0, ty: 4, scale: 1.04 };
    return { rx: 0, ry: 0, tx: 0, ty: 0, scale: 1 };
  })();

  const cameraTransform = `rotateX(${cam.rx}deg) rotateY(${cam.ry}deg) translate3d(${cam.tx}px, ${cam.ty}px, 0px) scale(${cam.scale})`;
  const activeFx = activeStep?.fx || '';
  const focusSeatId = activeStep?.focusSeat || null;
  const fledList = activeStep?.fledSeats || [];

  const topControls = (
    <div className="safe-pt absolute top-2 right-3 z-[98] flex items-center gap-1.5">
      <button
        id="intro-mute-btn"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggleMute();
        }}
        className="w-7 h-7 rounded-full bg-black/55 backdrop-blur-md border border-white/20 flex items-center justify-center text-slate-200 active:scale-95 transition cursor-pointer"
        aria-label={muted ? '開啟音效' : '靜音'}
      >
        {muted ? (
          <VolumeX className="w-3.5 h-3.5 text-rose-300" />
        ) : (
          <Volume2 className="w-3.5 h-3.5 text-emerald-300" />
        )}
      </button>
      <button
        id="btn-intro-skip"
        type="button"
        onClick={handleSkip}
        className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-white/25 text-[11px] font-bold text-white/90 hover:text-white active:scale-95 transition cursor-pointer"
      >
        跳過 &gt;&gt;
      </button>
    </div>
  );

  // ==================== FULLSCREEN WHATSAPP (AND LOCKSCREEN SLIDING UP) ====================
  if (stage === 'first_message' || lockSliding) {
    return (
      <div className="flex-1 flex flex-col relative overflow-hidden bg-[#0b141a]">
        {topControls}

        {/* Calm iOS Status Bar (23:30 / 22%) */}
        <div className="safe-pt shrink-0 bg-[#1f2c34] px-4 h-7 flex items-center justify-between text-[11px] font-semibold text-slate-200">
          <span className="font-mono-num">23:30</span>
          <div className="flex items-center gap-2 pr-24">
            <Wifi className="w-3.5 h-3.5" />
            <span className="font-mono-num text-[10.5px]">22%</span>
          </div>
        </div>

        {/* Calm WhatsApp Group Header (NO Game HUD yet!) */}
        <div className="shrink-0 bg-[#1f2c34] border-b border-white/10 px-3 py-2 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full overflow-hidden border border-pink-300/40 shrink-0">
            <img
              src="/assets/intro/bg_vip_room.webp"
              alt="群組頭像"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13.5px] font-extrabold text-white truncate">
              bianca’s big girl promo 🥂✨
            </div>
            <div
              className={`text-[11px] truncate font-semibold transition-colors ${
                sentStage === 'blue_typing' ? 'text-[#25d366]' : 'text-slate-400'
              }`}
            >
              {sentStage === 'blue_typing'
                ? 'Bianca 正在輸入...'
                : 'Bianca, Ceci, Hayden, Queena, Jayden, Yoyo, Bosco, 你'}
            </div>
          </div>
        </div>

        {/* Message Feed */}
        <div className="flex-1 min-h-0 overflow-y-auto slim-scroll wa-wallpaper px-3 py-3 space-y-2.5">
          {PRE_CHAT_HISTORY.map((msg) => {
            if (msg.type === 'system') {
              return (
                <div key={msg.id} className="flex justify-center my-1">
                  <div className="px-3 py-1 rounded-lg bg-[#182229]/90 border border-white/10 text-[10.5px] text-slate-300">
                    {msg.text}
                  </div>
                </div>
              );
            }
            const isCeci = msg.sender === 'ceci';
            return (
              <div key={msg.id} className="flex items-start gap-2">
                <CharacterAvatar charId={msg.sender} size={32} yoyoRevealed className="mt-0.5" />
                <div className="max-w-[80%] rounded-2xl rounded-tl-sm bg-[#202c33] border border-white/5 px-3 py-2 shadow-md">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span
                      className="text-[11px] font-extrabold"
                      style={{ color: isCeci ? '#4ade80' : '#f472b6' }}
                    >
                      {isCeci ? 'Ceci' : 'Bianca'}
                    </span>
                    <span className="text-[9.5px] px-1.5 py-[1px] rounded bg-white/8 text-slate-300 font-semibold">
                      {isCeci ? '雙面茶🍵' : '升職壽星🎂'}
                    </span>
                  </div>
                  {msg.type === 'image' && msg.evidenceType && <EvidencePhoto type={msg.evidenceType} />}
                  <p className="text-[13px] text-[#e9edef] leading-[1.45]">{msg.text}</p>
                  <div className="text-right text-[9.5px] text-slate-400 mt-1 font-mono-num">
                    {msg.time}
                  </div>
                </div>
              </div>
            );
          })}

          {sentStage !== 'idle' && (
            <div className="flex justify-end anim-msg-pop">
              <div className="max-w-[84%] rounded-2xl rounded-tr-sm bg-[#005c4b] px-3 py-2 shadow-md text-[#e9edef]">
                <EvidencePhoto type="receipt_thumb" />
                <p className="text-[13px] leading-[1.45]">{selectedChoice.text}</p>
                <div className="flex items-center justify-end gap-1 mt-1 text-[9.5px] text-emerald-100/75">
                  <span className="font-mono-num">23:30</span>
                  <CheckCheck
                    className="w-3.5 h-3.5 transition-colors duration-200"
                    style={{ color: sentStage === 'blue_typing' ? '#53BDEB' : '#94a3b8' }}
                  />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pre-loaded Composer */}
        <div className="safe-pb shrink-0 bg-[#111b21] border-t border-white/10 px-2.5 pt-2 pb-2 space-y-2">
          {sentStage === 'idle' ? (
            <>
              <div className="px-2.5 py-1.5 rounded-xl bg-amber-500/12 border border-amber-400/35 text-[11px] font-bold text-amber-200 text-center leading-snug">
                🎯 目標：發單追返 $8,000 卡數，切忌收錢前激走人走數！
              </div>

              <div className="grid grid-cols-2 gap-2">
                {OPENING_CHOICES.map((ch) => {
                  const active = selectedChoice.id === ch.id;
                  return (
                    <button
                      key={ch.id}
                      id={`intro-choice-${ch.id}`}
                      type="button"
                      onClick={() => {
                        playUiTap();
                        setSelectedChoice(ch);
                      }}
                      className={`text-left rounded-xl p-2.5 border transition cursor-pointer ${
                        active
                          ? 'bg-[#1a332b] border-emerald-400 shadow-[0_4px_0_#064e3b] -translate-y-0.5'
                          : 'bg-[#202c33] border-white/15 shadow-[0_4px_0_#0f172a] hover:border-emerald-400/50'
                      }`}
                    >
                      <div className="text-[11.5px] font-black text-white mb-0.5">{ch.title}</div>
                      <div className="text-[10px] text-slate-300 line-clamp-2 leading-snug">
                        {ch.text}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-end gap-2">
                <div className="flex-1 rounded-2xl bg-[#2a3942] border border-white/10 px-3 py-2 space-y-1.5">
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#111b21] border border-amber-300/35 text-[10px] font-bold text-amber-200">
                    <span>[🧾 滾得奢收據.jpg]</span>
                  </div>
                  <p className="text-[12px] text-white leading-snug">{selectedChoice.text}</p>
                </div>

                <button
                  id="btn-intro-send"
                  type="button"
                  onClick={handleSendFirstMessage}
                  className="w-11 h-11 rounded-full bg-[#00a884] text-[#041410] flex items-center justify-center shrink-0 shadow-[0_4px_14px_rgba(0,168,132,0.5)] active:scale-90 transition cursor-pointer"
                  aria-label="發送第一句"
                >
                  <Send className="w-4 h-4" />
                </button>
              </div>
            </>
          ) : (
            <div className="py-2 text-center text-[11.5px] font-bold text-slate-400">
              {sentStage === 'gray' ? '已送出… 全谷靜默咗 0.8 秒……' : '雙藍剔！Bianca 開始打字反擊…'}
            </div>
          )}
        </div>

        {/* Sliding Lock Screen exiting smoothly upward off WhatsApp */}
        {stage === 'lockscreen' && lockSliding && (
          <div
            className="anim-lockscreen-up absolute inset-0 z-[89] flex flex-col justify-between px-5 py-10 text-white pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, #0c1428 0%, #060a14 55%, #03050a 100%)',
            }}
          >
            <div className="flex flex-col items-center pt-2">
              <div className="px-4 py-1.5 rounded-full bg-black border border-white/15 flex items-center gap-2 shadow-xl mb-6">
                <LockOpen className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] font-bold text-slate-300">Face ID 已解鎖</span>
              </div>
              <div className="text-[11px] font-semibold text-slate-300/80">12 月 31 日 · 22% ⚡</div>
              <div className="font-mono-num text-[68px] leading-none font-bold tracking-tight mt-1">
                23:30
              </div>
            </div>
            <div className="my-auto">
              <div className="rounded-2xl bg-white/12 backdrop-blur-xl border border-white/20 p-3.5 flex items-start gap-3 shadow-2xl">
                <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
                  <CreditCard className="w-5 h-5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-[11px] font-extrabold text-white">銀行通知</div>
                  <p className="text-[12px] text-slate-100 leading-snug mt-0.5">
                    已簽賬 HKD 8,000.00（滾得奢火鍋）
                  </p>
                </div>
              </div>
            </div>
            <div className="flex justify-center">
              <div className="w-28 h-1 rounded-full bg-white/45" />
            </div>
          </div>
        )}
      </div>
    );
  }

  // ==================== 3D FIRST-PERSON SPATIAL DIORAMA ====================
  return (
    <div
      onClick={canTapStage ? handleAdvanceTap : undefined}
      style={{ perspective: '880px' }}
      className={`flex-1 relative overflow-hidden bg-[#060508] text-white ${
        canTapStage ? 'cursor-pointer' : ''
      } ${microShake ? 'anim-shake-light' : ''}`}
    >
      {topControls}

      {/* Top & Bottom 2.35:1 Cinema Letterbox Bars */}
      <div
        className={`pointer-events-none absolute top-0 left-0 right-0 h-12 bg-black z-[92] transition-transform duration-500 ${
          showLetterbox ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <div className="safe-pt px-3.5 h-full flex items-center text-[10.5px] font-bold tracking-wider text-amber-200/90 pr-28 truncate">
          {stage === 'story' && activeStep?.hud}
          {stage === 'pos_tap' && '23:18 • 侍應遞過 POS 終端機'}
          {stage === 'phone_zoom' && '23:30 • 銀行 SMS 震動'}
          {stage === 'lockscreen' && '23:30 • iPhone'}
        </div>
      </div>
      <div
        className={`pointer-events-none absolute bottom-0 left-0 right-0 h-12 bg-black z-[92] transition-transform duration-500 flex items-center justify-end px-4 ${
          showLetterbox ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {stage === 'story' && (
          <span
            className={`text-[10.5px] font-bold tracking-wide ${
              typingDone ? 'text-amber-300 anim-tap-bounce' : 'text-white/55'
            }`}
          >
            {typingDone ? '輕撳畫面繼續 ▼' : '打字中…輕撳直接顯示'}
          </span>
        )}
        {stage === 'pos_tap' && posCanContinue && (
          <span className="text-[10.5px] font-bold tracking-wide text-amber-300 anim-tap-bounce">
            輕撳畫面繼續 ▼
          </span>
        )}
      </div>

      {/* CONTINUOUS 3D FIRST-PERSON CAMERA WORLD */}
      <div
        className={`absolute inset-0 ${isPhoneZoom ? 'anim-phone-zoom' : ''}`}
        style={{
          transformOrigin: isPhoneZoom ? '80% 85%' : '50% 56%',
        }}
      >
        <div className={`w-full h-full ${!isPhoneZoom ? 'anim-pov-breathe' : ''}`}>
          <div
            className="relative w-full h-full"
            style={{
              transformStyle: 'preserve-3d',
              transform: cameraTransform,
              transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {/* LAYER 0: Back Room Skyline & Banquette (z-0, translateZ 0) */}
            <img
              src="/assets/intro/bg_vip_room.webp"
              alt="滾得奢 VIP 火鍋房"
              draggable={false}
              className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
                activeFx === 'silence_cold'
                  ? 'brightness-[0.72] saturate-[0.55]'
                  : activeFx === 'bill_slam'
                    ? 'brightness-[0.78] contrast-[1.08]'
                    : focusSeatId
                      ? 'brightness-[0.78] blur-[1.2px]'
                      : 'brightness-[0.95]'
              }`}
              style={{ transform: 'translateZ(0px)' }}
            />

            {/* LAYER 1: 5 Permanently Mounted 3D Seated Cutouts (zero flicker!) */}
            <div
              className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ${
                isPosStage ? 'opacity-0' : 'opacity-100'
              }`}
              style={{ transformStyle: 'preserve-3d' }}
            >
              {SEATS.map((seat) => {
                const isFocused = focusSeatId === seat.id;
                const isFled = fledList.includes(seat.id);
                const isBosco = seat.id === 'bosco';
                const isBoscoResting =
                  isBosco && (activeFx === 'silence_cold' || (activeFx === 'bosco_crash' && boscoSlumped));

                let seatTransform = 'translate3d(0px, 0px, 0px) scale(1)';
                let seatOpacity = 1;
                let seatFilter = 'drop-shadow(0 10px 18px rgba(0,0,0,0.65)) brightness(0.95)';
                let seatZ = 12;

                if (isBoscoResting) {
                  seatTransform = seat.slumpTransform;
                  seatOpacity = activeFx === 'silence_cold' ? 0.52 : 1;
                  seatFilter =
                    activeFx === 'silence_cold'
                      ? 'brightness(0.55) saturate(0.55) drop-shadow(0 10px 16px rgba(0,0,0,0.85))'
                      : `drop-shadow(0 0 18px ${seat.color}88) drop-shadow(0 14px 22px rgba(0,0,0,0.85))`;
                  seatZ = isFocused ? 18 : 11;
                } else if (isFled) {
                  seatTransform = seat.exitTransform;
                  seatOpacity = 0;
                  seatZ = 8;
                } else if (isFocused) {
                  seatTransform = seat.focusTransform;
                  seatOpacity = 1;
                  seatFilter = `drop-shadow(0 0 18px ${seat.color}aa) drop-shadow(0 14px 28px rgba(0,0,0,0.85)) brightness(1.06)`;
                  seatZ = 18;
                } else if (focusSeatId) {
                  seatTransform = 'translate3d(0px, 4px, -10px) scale(0.92)';
                  seatOpacity = 0.72;
                  seatFilter = 'brightness(0.45) drop-shadow(0 8px 14px rgba(0,0,0,0.7))';
                  seatZ = 10;
                }

                const useIdleBob = !isFocused && !isFled && !isBoscoResting && !isPosStage;

                return (
                  <div
                    key={seat.id}
                    className="absolute origin-bottom"
                    style={{
                      ...seat.posStyle,
                      zIndex: seatZ,
                      opacity: seatOpacity,
                      transform: seatTransform,
                      filter: seatFilter,
                      transition:
                        'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease, filter 420ms ease',
                      willChange: 'transform, opacity',
                    }}
                  >
                    <div
                      className={useIdleBob ? 'anim-seat-idle' : ''}
                      style={useIdleBob ? { animationDelay: seat.idleDelay } : undefined}
                    >
                      <img
                        src={seat.img}
                        alt={seat.alt}
                        draggable={false}
                        decoding="sync"
                        className="w-full h-auto select-none pointer-events-none block"
                      />

                      {/* Hayden 4-point white star glint flashing right over glasses lens */}
                      {seat.id === 'hayden' && activeFx === 'hayden_glint' && (
                        <svg
                          viewBox="0 0 60 60"
                          className="anim-lens-glint absolute left-[46%] top-[27%] w-10 h-10 pointer-events-none"
                        >
                          <path
                            d="M30 0 L34 26 L60 30 L34 34 L30 60 L26 34 L0 30 L26 26 Z"
                            fill="#ffffff"
                            filter="drop-shadow(0 0 8px rgba(255,255,255,0.95))"
                          />
                        </svg>
                      )}

                      {/* Bosco crash shockwave + dizzy stars + Zzz */}
                      {isBosco && isBoscoResting && activeFx === 'bosco_crash' && (
                        <>
                          <span className="anim-shockwave absolute left-1/2 top-[34%] -ml-10 -mt-10 w-20 h-20 rounded-full border-4 border-sky-300" />
                          <div className="anim-msg-pop absolute right-4 -top-6 flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-sky-950/92 border border-sky-300 text-sky-200 font-black text-[12px] shadow-xl">
                            <span className="inline-block anim-dizzy-spin text-[11px]">💫</span>
                            <span>Zzz... 🍺</span>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* LAYER 2: Foreground Occluding Round Marble Table Rim (same translateZ 0 = zero seam drift!) */}
            <img
              src="/assets/intro/bg_vip_room.webp"
              alt=""
              aria-hidden="true"
              draggable={false}
              className={`pointer-events-none absolute inset-0 z-20 w-full h-full object-cover transition-all duration-700 ${
                activeFx === 'silence_cold'
                  ? 'brightness-[0.72] saturate-[0.55]'
                  : activeFx === 'bill_slam'
                    ? 'brightness-[0.78] contrast-[1.08]'
                    : 'brightness-[0.96]'
              }`}
              style={{
                clipPath: 'ellipse(105% 45.5% at 50% 100%)',
                transform: 'translateZ(0px)',
              }}
            />

            {/* LAYER 3: Rising Translucent Hotpot Steam */}
            {!isPosStage && (
              <div
                className="pointer-events-none absolute left-[30%] top-[43%] w-[40%] h-[18%] z-[25] overflow-visible"
                style={{ transform: 'translateZ(20px)' }}
              >
                <div className="steam-1 absolute left-[18%] bottom-0 w-10 h-20 rounded-full bg-white/28 blur-md" />
                <div className="steam-2 absolute left-[46%] bottom-1 w-12 h-24 rounded-full bg-white/24 blur-lg" />
                <div className="steam-3 absolute left-[68%] bottom-0 w-9 h-20 rounded-full bg-white/24 blur-md" />
              </div>
            )}

            {/* Glowing buzzing notification spot on bottom-right tabletop iPhone during Phone Zoom */}
            {isPhoneZoom && (
              <div
                className={`pointer-events-none absolute left-[67%] top-[79%] w-[22%] h-[12%] z-[28] rounded-2xl border-2 border-sky-200/90 bg-sky-200/35 blur-[2px] shadow-[0_0_40px_rgba(125,211,252,0.95)] ${
                  phoneBuzzing ? 'anim-phone-table-buzz' : ''
                }`}
              />
            )}
          </div>
        </div>
      </div>

      {/* LAYER 4: Permanently Mounted Waiter POS Cross-Fade (600ms, zero flash) */}
      <div
        className={`absolute inset-0 z-30 transition-opacity duration-[600ms] ease-out ${
          isPosStage ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <img
          src="/assets/intro/pov_waiter_pos.webp"
          alt="侍應遞上 HKD 8,000.00 POS 機"
          draggable={false}
          className="w-full h-full object-cover"
        />

        {/* Guide caption under top letterbox before card tap */}
        {isPosStage && !approved && (
          <div className="pointer-events-none absolute top-14 left-4 right-4 z-30 flex justify-center">
            <div className="px-3.5 py-2 rounded-2xl bg-black/78 backdrop-blur-md border border-amber-300/40 text-[12px] font-bold text-amber-100 text-center shadow-xl min-h-[36px]">
              {typedText}
              {!typingDone && (
                <span className="inline-block w-1.5 h-3.5 bg-amber-300 ml-0.5 align-middle animate-pulse" />
              )}
            </div>
          </div>
        )}

        {/* Pulsing NFC target ring over POS green screen */}
        <button
          id="btn-pos-ring"
          type="button"
          disabled={!isPosStage || approved}
          onClick={triggerCardTap}
          className={`absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-[152px] h-[78px] rounded-2xl flex items-center justify-center cursor-pointer bg-transparent border-0 z-20 ${
            approved ? 'pointer-events-none' : ''
          }`}
          aria-label="向上推／點擊拍卡 $8,000"
        >
          {!approved ? (
            <>
              <span className="anim-pos-nfc-pulse absolute inset-0 rounded-2xl border-2 border-emerald-300 bg-emerald-400/15" />
              <span className="px-2.5 py-1 rounded-full bg-black/82 border border-emerald-300/75 text-[10.5px] font-black text-emerald-200 whitespace-nowrap shadow-lg">
                向上推／點擊拍卡 $8,000
              </span>
            </>
          ) : (
            <>
              {nfcRipple && (
                <>
                  <span className="anim-nfc-ripple absolute w-24 h-24 rounded-full border-4 border-emerald-300" />
                  <span
                    className="anim-nfc-ripple absolute w-16 h-16 rounded-full border-4 border-white"
                    style={{ animationDelay: '0.12s' }}
                  />
                </>
              )}
              <div className="anim-msg-pop px-3.5 py-1.5 rounded-xl bg-emerald-600/95 border-2 border-emerald-100 shadow-[0_0_26px_rgba(16,185,129,0.95)] flex items-center gap-1.5 text-white font-black text-[13.5px] -rotate-6">
                <CheckCircle2 className="w-4 h-4" />
                <span>APPROVED</span>
              </div>
            </>
          )}
        </button>

        {/* 3D Outstretched Player Right Hand holding HUMAN ATM 8821 black card (trembles while waiting/dragging!) */}
        <div
          className="absolute inset-x-0 bottom-[18px] z-30 flex flex-col items-center pointer-events-none"
          style={{ perspective: '680px' }}
        >
          <button
            id="btn-pov-card"
            type="button"
            disabled={!isPosStage || !handRaised || approved}
            onClick={handleCardClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              touchAction: 'none',
              transform: !handRaised
                ? 'translate3d(0, 115%, 0) rotateX(18deg) scale(0.95)'
                : `translate3d(0, ${dragY}px, 0) rotateX(${isDragging ? 10 : 4}deg) scale(${approved ? 0.86 : 1})`,
              transition: isDragging ? 'none' : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`relative w-[258px] max-w-[74vw] aspect-square cursor-grab active:cursor-grabbing bg-transparent border-0 p-0 focus:outline-none drop-shadow-[0_22px_36px_rgba(0,0,0,0.85)] ${
              isPosStage && handRaised && !approved ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            aria-label="向上推或點擊右手拍卡 $8,000"
          >
            <div
              className={`relative w-full h-full ${
                isPosStage && handRaised && !approved
                  ? isDragging
                    ? 'anim-hand-tremble-hard'
                    : 'anim-hand-tremble'
                  : ''
              }`}
            >
              <img
                src="/assets/intro/pov_hand_card.webp"
                alt="右手持黑卡 HUMAN ATM 8821"
                draggable={false}
                className="w-full h-full object-contain pointer-events-none select-none"
              />
              {isPosStage && handRaised && !approved && (
                <>
                  <span
                    className="absolute left-3 top-6 text-[20px] pointer-events-none animate-pulse drop-shadow"
                    aria-hidden="true"
                  >
                    💦
                  </span>
                  <span
                    className="absolute right-4 top-10 text-[18px] pointer-events-none animate-pulse drop-shadow"
                    style={{ animationDelay: '0.25s' }}
                    aria-hidden="true"
                  >
                    💦
                  </span>
                </>
              )}
            </div>
          </button>
        </div>

        {/* Bank SMS Notification placed cleanly BELOW the outstretched hand */}
        {isPosStage && bankSmsVisible && (
          <div
            id="intro-bank-sms"
            className="anim-msg-pop pointer-events-none absolute bottom-[104px] left-3 right-3 z-[85] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#111827]/95 backdrop-blur-xl border border-red-400/65 shadow-2xl"
          >
            <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-black text-red-300">銀行通知 · SMS</span>
                <span className="text-slate-400">而家</span>
              </div>
              <p className="text-[11.5px] font-bold text-white leading-snug mt-0.5">
                【銀行通知】尾數 8821 已簽賬 HKD 8,000.00
              </p>
            </div>
          </div>
        )}

        {/* Pulsing wait-for-tap prompt directly below Bank SMS */}
        {isPosStage && posCanContinue && (
          <div className="pointer-events-none absolute inset-x-4 bottom-[52px] z-[86] flex justify-center">
            <div className="anim-tap-bounce px-4 py-1.5 rounded-full bg-black/85 backdrop-blur-md border border-amber-300/65 text-[12px] font-black text-amber-200 shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
              已扣數 $8,000・輕撳畫面繼續 ▼
            </div>
          </div>
        )}
      </div>

      {/* ==================== SITUATIONAL VISUAL FX LAYER (STORY STEPS) ==================== */}
      {stage === 'story' && (
        <div className="pointer-events-none absolute inset-0 z-[36] overflow-hidden">
          {/* Step 0: Golden celebration confetti & Cheers badge */}
          {activeFx === 'celebration' && (
            <>
              <div className="absolute inset-x-0 top-[14%] flex justify-center anim-msg-pop">
                <div className="px-4 py-1.5 rounded-full bg-amber-500/20 backdrop-blur-md border border-amber-300/60 text-[15px] font-black text-amber-200 shadow-[0_0_24px_rgba(251,191,36,0.45)]">
                  🥂 Cheers!! 升職快樂 ✨
                </div>
              </div>
              {CONFETTI_PIECES.map((p, i) => (
                <span
                  key={i}
                  className="anim-confetti absolute -top-4 rounded-[2px]"
                  style={{
                    left: p.left,
                    width: `${p.w}px`,
                    height: `${p.h}px`,
                    backgroundColor: p.color,
                    transform: `rotate(${p.rot})`,
                    animationDelay: p.delay,
                    animationDuration: p.dur,
                  }}
                />
              ))}
            </>
          )}

          {/* Step 1: Rolling $8,000 badge with flying 💸 + 4 floating dish price holo-tags */}
          {activeFx === 'feast_flash' && (
            <>
              <div className="absolute inset-x-0 top-[13%] flex justify-center anim-msg-pop">
                <div
                  className={`relative inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-black/80 backdrop-blur-md border border-red-400/75 shadow-xl ${
                    odometerValue >= 8000 ? 'anim-bill-8k-pulse' : ''
                  }`}
                >
                  <span className="anim-money-left pointer-events-none absolute -left-5 -top-1 text-[18px]">
                    💸
                  </span>
                  <span
                    className="anim-money-right pointer-events-none absolute -right-5 -top-1 text-[18px]"
                    style={{ animationDelay: '0.55s' }}
                  >
                    💸
                  </span>
                  <span
                    className="anim-money-left pointer-events-none absolute -left-3 bottom-0 text-[15px]"
                    style={{ animationDelay: '1.05s' }}
                  >
                    💸
                  </span>
                  <span
                    className="anim-money-right pointer-events-none absolute -right-3 bottom-0 text-[15px]"
                    style={{ animationDelay: '1.4s' }}
                  >
                    💸
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-red-600 text-[9.5px] font-black text-white animate-pulse">
                    💸 LIVE 帳單
                  </span>
                  <span className="font-mono-num text-[21px] font-black text-amber-200 leading-none">
                    HK$ {odometerValue.toLocaleString('en-US')}.00
                  </span>
                </div>
              </div>
              {ORDER_TAGS.map((tag) => (
                <div
                  key={tag.label}
                  className={`anim-order-tag absolute ${tag.pos} px-2.5 py-1 rounded-xl bg-black/78 backdrop-blur-md border text-[11px] font-black text-white shadow-xl`}
                  style={{
                    borderColor: tag.color,
                    boxShadow: `0 0 16px ${tag.color}55`,
                    animationDelay: tag.delay,
                  }}
                >
                  {tag.label}
                </div>
              ))}
            </>
          )}

          {/* Step 2: Crimson vignette + Double Shockwave Rings + Flying 💸 + Dramatic $8,000 Bill Folder */}
          {activeFx === 'bill_slam' && (
            <>
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'radial-gradient(circle at 50% 34%, rgba(220,38,38,0.28) 0%, rgba(127,29,29,0.16) 40%, rgba(69,10,10,0.6) 100%)',
                }}
              />
              <div className="absolute left-1/2 top-[26%] -ml-24 -mt-24 w-48 h-48 rounded-full border-4 border-red-400/95 anim-shockwave" />
              <div
                className="absolute left-1/2 top-[26%] -ml-24 -mt-24 w-48 h-48 rounded-full border-4 border-amber-300/90 anim-shockwave"
                style={{ animationDelay: '0.22s' }}
              />
              <div
                className="absolute inset-x-6 top-[14%] flex justify-center"
                style={{ perspective: '700px' }}
              >
                <div
                  className="relative anim-bill-folder-rise w-full max-w-[298px] rounded-2xl bg-gradient-to-br from-[#6f121e] via-[#450a12] to-[#230509] border-2 border-amber-400/85 p-2.5 shadow-[0_0_40px_rgba(220,38,38,0.55),0_24px_55px_rgba(0,0,0,0.92)]"
                  style={{ transform: 'rotateX(10deg)' }}
                >
                  <div className="anim-tap-bounce absolute -top-3 -right-2 z-20 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-red-600 to-amber-500 border border-amber-200 text-[10.5px] font-black text-white shadow-lg rotate-6">
                    ⚡ $8,000 暴擊！
                  </div>
                  <span className="anim-money-left pointer-events-none absolute -left-4 top-6 text-[22px]">
                    💸
                  </span>
                  <span
                    className="anim-money-right pointer-events-none absolute -right-4 top-8 text-[22px]"
                    style={{ animationDelay: '0.45s' }}
                  >
                    💸
                  </span>
                  <span
                    className="anim-money-left pointer-events-none absolute -left-2 bottom-2 text-[17px]"
                    style={{ animationDelay: '0.95s' }}
                  >
                    💸
                  </span>
                  <span
                    className="anim-money-right pointer-events-none absolute -right-2 bottom-2 text-[17px]"
                    style={{ animationDelay: '1.3s' }}
                  >
                    💸
                  </span>
                  <div className="rounded-xl thermal-paper px-4 py-3 text-center border border-stone-300">
                    <div className="text-[10px] font-black tracking-[0.18em] text-stone-500">
                      滾得奢 PRIVATE HOTPOT · VIP-08
                    </div>
                    <div className="border-t border-b border-dashed border-stone-400 my-1.5 py-1 flex justify-between text-[10.5px] font-mono-num text-stone-700">
                      <span>8 PAX · 菜式＋加一＋雜費</span>
                      <span>23:15</span>
                    </div>
                    <div className="anim-bill-8k-pulse inline-block font-mono-num text-[30px] font-black text-red-600 leading-none py-0.5">
                      HK$ 8,000.00
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Steps 3-7: Color-keyed speed lines matching focused fleeing friend */}
          {activeStep?.kind === 'dialogue' && (
            <div
              className="absolute inset-0 speed-lines-bg opacity-35"
              style={{
                maskImage: 'radial-gradient(circle at 50% 45%, transparent 32%, black 92%)',
                WebkitMaskImage: 'radial-gradient(circle at 50% 45%, transparent 32%, black 92%)',
              }}
            />
          )}

          {/* Step 3: Pink sparkle accents for Bianca */}
          {activeFx === 'bianca_sparkle' && (
            <>
              <span className="absolute left-[18%] top-[24%] text-[20px] anim-tap-bounce">✨</span>
              <span
                className="absolute right-[18%] top-[26%] text-[22px] anim-tap-bounce"
                style={{ animationDelay: '0.25s' }}
              >
                💅
              </span>
              <span
                className="absolute right-[24%] top-[44%] text-[16px] anim-tap-bounce"
                style={{ animationDelay: '0.45s' }}
              >
                ✨
              </span>
            </>
          )}

          {/* Step 8: Cold desaturated blue-slate silence vignette */}
          {activeFx === 'silence_cold' && (
            <div className="absolute inset-0 bg-slate-950/38 backdrop-saturate-50 transition-all duration-700" />
          )}

          {/* Camera shutter white flash burst overlay (Step 1 & Step 6) */}
          {flashBurstKey > 0 && (
            <div
              key={flashBurstKey}
              className="anim-camera-flash absolute inset-0 bg-white pointer-events-none"
            />
          )}
        </div>
      )}

      {/* ==================== STORY TEXT BOXES ==================== */}
      {/* Narration / Event Statements: below all 7 faces for group scenes, dead center for empty room */}
      {stage === 'story' && activeStep?.kind === 'narration' && (
        <div
          className={`pointer-events-none absolute inset-x-4 z-[60] flex justify-center ${
            activeStep.textPos === 'below_faces'
              ? 'top-[65%] -translate-y-1/2'
              : 'top-1/2 -translate-y-1/2'
          }`}
        >
          <div className="w-full max-w-[366px] rounded-2xl bg-black/82 backdrop-blur-md border border-amber-300/45 px-5 py-4 text-center shadow-[0_20px_60px_rgba(0,0,0,0.88)]">
            <p className="text-[15.5px] font-extrabold text-slate-50 leading-[1.6] min-h-[50px]">
              {typedText}
              {!typingDone && (
                <span className="inline-block w-1.5 h-4 bg-amber-300 ml-0.5 align-middle animate-pulse" />
              )}
            </p>
            {typingDone && (
              <div className="anim-tap-bounce mt-2.5 text-[11.5px] font-black text-amber-300 tracking-wide">
                輕撳繼續 ▼
              </div>
            )}
          </div>
        </div>
      )}

      {/* Fleeing Character Excuse Dialogue: raised over lower table rim (face stays 100% clear!) */}
      {stage === 'story' && activeStep?.kind === 'dialogue' && (
        <>
          <div className="pointer-events-none absolute top-[58px] left-4 right-4 z-[60] flex justify-center">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0a0c12]/90 backdrop-blur-md border text-[11.5px] font-black text-white shadow-[0_8px_24px_rgba(0,0,0,0.8)] max-w-full"
              style={{ borderColor: activeStep.color }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: activeStep.color }}
              />
              <span className="truncate">{activeStep.badge}</span>
            </div>
          </div>

          <div className="pointer-events-none absolute top-[67%] left-4 right-4 z-[60] rounded-2xl bg-black/84 backdrop-blur-md border border-white/18 px-4 py-3 shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-[11px] font-black" style={{ color: activeStep.color }}>
                {activeStep.speaker}
              </span>
              {typingDone && (
                <span className="anim-tap-bounce text-[10.5px] font-black text-amber-300">
                  輕撳繼續 ▼
                </span>
              )}
            </div>
            <p className="text-[15.5px] font-extrabold text-white leading-snug min-h-[22px]">
              {typedText}
              {!typingDone && (
                <span className="inline-block w-1.5 h-4 bg-amber-300 ml-0.5 align-middle animate-pulse" />
              )}
            </p>
          </div>
        </>
      )}

      {/* ==================== CLEAN 1-TAP 3D TITLE SPLASH ==================== */}
      {stage === 'title' && (
        <div
          className={`absolute inset-0 z-[90] flex flex-col justify-between px-5 pt-14 pb-14 transition-opacity duration-300 ${
            titleExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{
            background:
              'linear-gradient(180deg, rgba(6,5,8,0.80) 0%, rgba(6,5,8,0.08) 38%, rgba(6,5,8,0.12) 64%, rgba(4,3,6,0.92) 100%)',
          }}
        >
          {/* Floating warm golden champagne sparkles */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {TITLE_SPARKLES.map((emb, i) => (
              <span
                key={i}
                className="anim-ember absolute rounded-full blur-[0.7px]"
                style={{
                  left: emb.left,
                  bottom: emb.bottom,
                  width: `${emb.size}px`,
                  height: `${emb.size}px`,
                  backgroundColor: emb.color,
                  boxShadow: `0 0 12px ${emb.color}`,
                  animationDelay: emb.delay,
                  animationDuration: emb.dur,
                }}
              />
            ))}
          </div>

          {/* Top-left endings gallery button (always visible for discoverability) */}
          {onOpenGallery && (
            <div className="safe-pt absolute top-2 left-3 z-[98]">
              <button
                id="btn-open-gallery"
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenGallery();
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-amber-300/35 text-[10.5px] font-bold text-amber-200 cursor-pointer active:scale-95 transition"
              >
                <Trophy className="w-3 h-3 text-amber-400" />
                <span>結局圖鑑 ({unlockedCount} / 6)</span>
              </button>
            </div>
          )}

          {/* Bottom-right Buy me a coffee Ko-fi corner link */}
          <div className="safe-pb absolute bottom-2 right-3 z-[98]">
            <a
              id="link-buy-me-coffee"
              href="https://ko-fi.com/wishyouallthebest"
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-amber-300/45 text-[10.5px] font-bold text-amber-200 hover:border-amber-300/80 active:scale-95 transition shadow-lg"
            >
              <span>☕ Buy me a coffee</span>
            </a>
          </div>

          {/* Top Title Cluster (middle kept wide open so all 7 3D seated friends shine!) */}
          <div className="relative z-10 flex flex-col items-center text-center anim-cover-fade-in">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-amber-300/45 text-[10.5px] font-bold tracking-[0.14em] text-amber-200 mb-2.5">
              <span>銅鑼灣高空 VIP 房 • 21:00</span>
            </div>

            <h1 className="text-[31px] sm:text-[34px] font-black tracking-tight text-white leading-tight drop-shadow-[0_6px_24px_rgba(0,0,0,0.95)]">
              《$8,000 地獄 AA 制》
            </h1>
            <p className="text-[13.5px] font-bold tracking-[0.26em] text-amber-300 mt-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.95)]">
              人緣王拆數修羅場
            </p>
          </div>

          {/* Bottom Gleaming 3D Enter CTA + Sound Test Pill */}
          <div className="relative z-10 flex flex-col items-center gap-2.5 safe-pb">
            <button
              id="btn-cover-start"
              type="button"
              onClick={handleStartFromTitle}
              className="relative overflow-hidden w-full max-w-[340px] py-3.5 px-5 rounded-2xl bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 border border-amber-200/75 text-[#1f1002] text-[16px] font-black tracking-wide shadow-[0_6px_0_#92400e,0_16px_38px_rgba(245,158,11,0.4)] active:translate-y-[4px] active:shadow-[0_2px_0_#92400e] transition cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="anim-btn-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent"
              />
              <span className="relative z-10">🥂 推門入席（開啟音效）</span>
            </button>

            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                id="btn-cover-test-sound"
                type="button"
                onClick={handleTestSoundClick}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold active:scale-95 transition cursor-pointer ${
                  testSoundOk
                    ? 'bg-emerald-900/75 border-emerald-400/70 text-emerald-200'
                    : 'bg-black/60 border-white/25 text-amber-200 hover:border-amber-300/60'
                }`}
              >
                <span>{testSoundOk ? '✅ 已響聲！' : '🔊 點此試聲'}</span>
              </button>
              <button
                id="btn-cover-share"
                type="button"
                onClick={async (e) => {
                  e.stopPropagation();
                  playUiTap();
                  const res = await shareGameLink();
                  if (res.method === 'clipboard' && res.ok) {
                    setShareFeedback('copied');
                  } else if (res.ok) {
                    setShareFeedback('shared');
                  }
                  setTimeout(() => setShareFeedback(''), 2200);
                }}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[11px] font-bold active:scale-95 transition cursor-pointer ${
                  shareFeedback
                    ? 'bg-emerald-900/75 border-emerald-400/70 text-emerald-200'
                    : 'bg-black/60 border-white/25 text-slate-100 hover:border-amber-300/60'
                }`}
              >
                <Share2 className="w-3 h-3" />
                <span>
                  {shareFeedback === 'copied'
                    ? '已複製連結！'
                    : shareFeedback === 'shared'
                      ? '已分享！'
                      : '分享遊戲'}
                </span>
              </button>
              {!assetsReady && (
                <span className="text-[10.5px] font-semibold text-amber-200/75">載入中…</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Time & Location Bridge Intertitle (pure black screen, centered narration box, waits for tap!) */}
      {stage === 'time_bridge' && (
        <div className="pointer-events-none absolute inset-0 z-[87] bg-black flex flex-col items-center justify-center px-5 text-center">
          <div className="w-full max-w-[356px] rounded-2xl bg-white/5 border border-white/15 px-5 py-5">
            <p className="anim-cover-fade-in text-[15.5px] font-bold tracking-wide text-slate-100 leading-[1.7] min-h-[52px]">
              {typedText}
              {!typingDone && (
                <span className="inline-block w-1.5 h-4 bg-amber-300 ml-0.5 align-middle animate-pulse" />
              )}
            </p>
            {typingDone && (
              <div className="anim-tap-bounce mt-4 inline-block px-4 py-1.5 rounded-full bg-white/10 border border-amber-300/50 text-[12px] font-black text-amber-200">
                輕撳解鎖手機 ▼
              </div>
            )}
          </div>
        </div>
      )}

      {/* Lock Screen Overlay (brief 1.35s Face ID unlock sliding up into WhatsApp) */}
      {stage === 'lockscreen' && !lockSliding && (
        <div
          className="absolute inset-0 z-[88] flex flex-col justify-between px-5 py-14 text-white anim-msg-pop"
          style={{
            background: 'linear-gradient(180deg, #0c1428 0%, #060a14 55%, #03050a 100%)',
          }}
        >
          <div className="flex flex-col items-center pt-2">
            <div className="px-4 py-1.5 rounded-full bg-black border border-white/15 flex items-center gap-2 shadow-xl mb-6">
              {faceUnlocked ? (
                <LockOpen className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Lock className="w-3.5 h-3.5 text-slate-300 animate-pulse" />
              )}
              <span className="text-[10px] font-bold text-slate-300">
                {faceUnlocked ? 'Face ID 已解鎖' : '辨識中…'}
              </span>
            </div>
            <div className="text-[11px] font-semibold text-slate-300/80">12 月 31 日 · 22% ⚡</div>
            <div className="font-mono-num text-[68px] leading-none font-bold tracking-tight mt-1">
              23:30
            </div>
          </div>

          <div className="space-y-3 my-auto">
            <div className="rounded-2xl bg-white/12 backdrop-blur-xl border border-white/20 p-3.5 flex items-start gap-3 shadow-2xl">
              <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
                <CreditCard className="w-5 h-5 text-white" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-extrabold text-white">銀行通知</span>
                  <span className="text-slate-300">12 分鐘前</span>
                </div>
                <p className="text-[12px] text-slate-100 leading-snug mt-0.5">
                  已簽賬 HKD 8,000.00（滾得奢火鍋）
                </p>
              </div>
            </div>

            <div className="rounded-2xl bg-white/8 backdrop-blur-lg border border-white/10 p-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#00a884] flex items-center justify-center shrink-0">
                <MessageCircle className="w-4 h-4 text-white" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-slate-200 truncate">
                  🥂 bianca’s big girl promo 🥂✨
                </div>
                <div className="text-[10.5px] text-slate-400">點解仲未有人提埋單……</div>
              </div>
            </div>
          </div>

          <div className="flex justify-center">
            <div className="w-28 h-1 rounded-full bg-white/45" />
          </div>
        </div>
      )}
    </div>
  );
}
