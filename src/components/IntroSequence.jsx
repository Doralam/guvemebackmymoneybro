import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCheck,
  CheckCircle2,
  CreditCard,
  Lock,
  LockOpen,
  MessageCircle,
  Send,
  Trophy,
  Volume2,
  VolumeX,
  Wifi,
} from 'lucide-react';
import { CharacterAvatar, EvidencePhoto } from './CharacterAvatar';
import {
  playBillSlam,
  playCharTypingTick,
  playCutinSlash,
  playFaceIdUnlock,
  playHeartacheThud,
  playMessageSent,
  playPhoneBuzz,
  playPosBeep,
  playTableThud,
  playTestSound,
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

const COVER_SUSPECTS = [
  { id: 'bianca', quote: 'Bianca：「我去補個妝先～💅」', color: '#f472b6' },
  { id: 'hayden', quote: 'Hayden：「計返 4% 回贈＋里數 🥩」', color: '#60a5fa' },
  { id: 'queena', quote: 'Queena：「我只係食咗三條菜 🍷」', color: '#f59e0b' },
  { id: 'ceci', quote: 'Ceci：「我最錫 Bianca 㗎 🍵」', color: '#4ade80' },
  { id: 'jayden', quote: 'Jayden：「兄弟我包底（封頂）💘」', color: '#fb923c' },
  { id: 'yoyo', quote: 'Yoyo：「我計 0.5 份好唔好 🎀」', color: '#f9a8d4' },
  { id: 'bosco', quote: 'Bosco：「Zzz... 🍺」', color: '#38bdf8' },
];

const COVER_EMBERS = [
  { left: '14%', bottom: '28%', size: 5, color: 'rgba(251, 191, 36, 0.72)', delay: '0s', dur: '4.6s' },
  { left: '28%', bottom: '18%', size: 4, color: 'rgba(251, 113, 133, 0.65)', delay: '1.1s', dur: '5.2s' },
  { left: '46%', bottom: '24%', size: 6, color: 'rgba(253, 224, 71, 0.65)', delay: '0.5s', dur: '4.3s' },
  { left: '63%', bottom: '20%', size: 4, color: 'rgba(251, 146, 60, 0.72)', delay: '1.8s', dur: '5.4s' },
  { left: '78%', bottom: '26%', size: 5, color: 'rgba(244, 114, 182, 0.62)', delay: '2.4s', dur: '4.9s' },
  { left: '88%', bottom: '14%', size: 4, color: 'rgba(251, 191, 36, 0.6)', delay: '0.9s', dur: '5.7s' },
];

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

const CUTINS = [
  {
    id: 'bianca',
    img: '/assets/intro/cutin_bianca.webp',
    badge: 'Bianca｜升職壽星 • 藉口閃人',
    speaker: 'Bianca (升職壽星🎂)',
    line: '哎呀我去補個妝先～💅',
    audioChar: 'bianca',
    side: 'right',
    bgGrad: 'linear-gradient(125deg, #500724 0%, #9d174d 55%, #1e0a14 100%)',
    border: '#f472b6',
    imgClass: 'h-[118%] max-w-none right-2 bottom-[-8%]',
  },
  {
    id: 'hayden',
    img: '/assets/intro/cutin_hayden.webp',
    badge: 'Hayden｜金融 Bro • 扮忙逃走',
    speaker: 'Hayden (金融Bro🥩)',
    line: '喂老細搵我聽個 call！📱',
    audioChar: 'hayden',
    side: 'left',
    bgGrad: 'linear-gradient(125deg, #0f172a 0%, #1e3a8a 58%, #091124 100%)',
    border: '#60a5fa',
    imgClass: 'h-[118%] max-w-none left-0 bottom-[-10%]',
    lensGlint: true,
  },
  {
    id: 'jayden_yoyo',
    img: '/assets/intro/cutin_jayden_yoyo.webp',
    badge: 'Jayden & Yoyo｜空降情侶 • 雙雙開溜',
    speaker: 'Jayden & Yoyo',
    line: '我哋落樓攞車先！🚗',
    audioChar: 'jayden',
    side: 'right',
    bgGrad: 'linear-gradient(125deg, #431407 0%, #9a3412 52%, #500724 100%)',
    border: '#fb923c',
    imgClass: 'w-[106%] max-w-none left-1/2 -translate-x-1/2 bottom-[-4%]',
  },
  {
    id: 'ceci_queena',
    img: '/assets/intro/cutin_ceci_queena.webp',
    badge: 'Ceci & Queena｜偽閨蜜組 • 趁機走佬',
    speaker: 'Ceci & Queena',
    line: '去鏡前影埋張 OOTD！📸',
    audioChar: 'ceci',
    side: 'left',
    bgGrad: 'linear-gradient(125deg, #052e16 0%, #166534 50%, #78350f 100%)',
    border: '#4ade80',
    imgClass: 'w-[108%] max-w-none left-1/2 -translate-x-1/2 bottom-[-4%]',
  },
  {
    id: 'bosco',
    img: '/assets/intro/cutin_bosco.webp',
    badge: 'Bosco｜扮醉大爺 • 就地斷片',
    speaker: 'Bosco (扮醉大爺🍺)',
    line: '唔…我仲飲得……Zzz 🍺',
    audioChar: 'bosco',
    side: 'right',
    bgGrad: 'linear-gradient(125deg, #0c4a6e 0%, #075985 55%, #09131c 100%)',
    border: '#38bdf8',
    imgClass: 'h-[114%] max-w-none left-1/2 -translate-x-1/2 bottom-[-6%]',
    slumps: true,
  },
];

const BILL_PIVOT_LINE = '張單一放低，全場眼神即刻閃縮……';
const SILENCE_LINE = '……轉眼間對面 6 張凳空晒，得返你一個坐定定。';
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
  // 'cover' | 'shot1_establish' | 'shot2_cutins' | 'shot3_silence' | 'shot4_pos_tap' | 'shot5_phone_zoom' | 'time_bridge' | 'lockscreen' | 'first_message'
  const [shot, setShot] = useState('cover');
  const [coverExiting, setCoverExiting] = useState(false);
  const [assetsReady, setAssetsReady] = useState(false);
  const [odometerValue, setOdometerValue] = useState(0);
  const [spotlightIdx, setSpotlightIdx] = useState(0);
  const [testSoundOk, setTestSoundOk] = useState(false);

  const [billShown, setBillShown] = useState(false);
  const [billPivotShown, setBillPivotShown] = useState(false);
  const [cutIdx, setCutIdx] = useState(-1);
  const [typedText, setTypedText] = useState('');
  const [typingDone, setTypingDone] = useState(false);
  const [boscoSlumped, setBoscoSlumped] = useState(false);
  const [microShake, setMicroShake] = useState(false);

  // Shot 4: POS cross-fade + First-Person card tap
  const [handRaised, setHandRaised] = useState(false);
  const [approved, setApproved] = useState(false);
  const [bankSmsVisible, setBankSmsVisible] = useState(false);
  const [posCanContinue, setPosCanContinue] = useState(false);
  const [nfcRipple, setNfcRipple] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef(0);
  const draggedEnoughRef = useRef(false);

  // Shot 5: Zoom into tabletop phone -> Time bridge -> Lock Screen -> WhatsApp
  const [phoneBuzzing, setPhoneBuzzing] = useState(false);
  const [faceUnlocked, setFaceUnlocked] = useState(false);
  const [lockSliding, setLockSliding] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(OPENING_CHOICES[0]);
  const [sentStage, setSentStage] = useState('idle'); // 'idle' | 'gray' | 'blue_typing'

  const timersRef = useRef([]);
  const typingIntervalRef = useRef(null);
  const typingTargetRef = useRef('');
  const boscoSlumpedRef = useRef(false);
  const finishedRef = useRef(false);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn, delay) => {
    const id = setTimeout(fn, delay);
    timersRef.current.push(id);
    return id;
  }, []);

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

  useEffect(() => {
    return () => {
      clearTimers();
      stopTypingInterval();
    };
  }, [clearTimers, stopTypingInterval]);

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

  // Cover: rolling $0 -> $8,000.00 odometer animation over 1.1s
  useEffect(() => {
    if (shot !== 'cover') return undefined;
    let rafId = null;
    const start = performance.now();
    const duration = 1100;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setOdometerValue(Math.round(eased * 8000));
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [shot]);

  // Cover: auto-cycle 7 suspects spotlight every 1.5s
  useEffect(() => {
    if (shot !== 'cover') return undefined;
    const iv = setInterval(() => {
      setSpotlightIdx((idx) => (idx + 1) % COVER_SUSPECTS.length);
    }, 1500);
    return () => clearInterval(iv);
  }, [shot]);

  // Reusable Ace Attorney-style typewriter driver (NO auto-advance after completion!)
  useEffect(() => {
    let target = '';
    let charVoice = 'narrator';
    let stepMs = 42;

    if (shot === 'shot1_establish' && billPivotShown) {
      target = BILL_PIVOT_LINE;
      charVoice = 'narrator';
      stepMs = 44;
    } else if (shot === 'shot2_cutins' && cutIdx >= 0 && CUTINS[cutIdx]) {
      target = CUTINS[cutIdx].line;
      charVoice = CUTINS[cutIdx].audioChar;
      stepMs = 40;
    } else if (shot === 'shot3_silence') {
      target = SILENCE_LINE;
      charVoice = 'narrator';
      stepMs = 48;
    } else if (shot === 'shot4_pos_tap' && !approved) {
      target = POS_GUIDE_LINE;
      charVoice = 'narrator';
      stepMs = 38;
    } else if (shot === 'time_bridge') {
      target = TIME_BRIDGE_LINE;
      charVoice = 'narrator';
      stepMs = 44;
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
        playCharTypingTick(charVoice);
      }
      if (i >= chars.length) {
        stopTypingInterval();
        setTypingDone(true);
      }
    }, stepMs);

    return () => stopTypingInterval();
  }, [shot, billPivotShown, cutIdx, approved, stopTypingInterval]);

  // Bosco slump helper (idempotent per cut)
  const triggerBoscoSlump = useCallback(() => {
    if (boscoSlumpedRef.current) return;
    boscoSlumpedRef.current = true;
    setBoscoSlumped(true);
    setMicroShake(true);
    playTableThud();
    vibrate([60, 30, 80]);
    schedule(() => setMicroShake(false), 360);
  }, [schedule]);

  // Enter Shot 2 cleanly so Cut 1 animates smoothly from offscreen
  const enterShot2Cutins = useCallback(() => {
    clearTimers();
    setCutIdx(-1);
    setShot('shot2_cutins');
    schedule(() => {
      setCutIdx(0);
    }, 35);
  }, [clearTimers, schedule]);

  // ==================== COVER CTA & TEST SOUND ====================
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
    schedule(() => setTestSoundOk(false), 1800);
  };

  const handleStartFromCover = () => {
    if (coverExiting) return;
    if (onEnableAudio) {
      onEnableAudio();
    } else {
      unlockAudio({ playConfirm: true });
    }
    vibrate(25);
    setCoverExiting(true);
    schedule(() => {
      setShot('shot1_establish');
    }, 320);
  };

  // ==================== SHOT 1: BILL SLAM -> PIVOT TEXT (WAIT FOR TAP) ====================
  useEffect(() => {
    if (shot !== 'shot1_establish') return undefined;
    setBillShown(false);
    setBillPivotShown(false);

    schedule(() => {
      setBillShown(true);
      setMicroShake(true);
      playBillSlam();
      vibrate(55);
      schedule(() => setMicroShake(false), 300);
    }, 350);

    schedule(() => {
      setBillPivotShown(true);
    }, 1250);

    return () => clearTimers();
  }, [shot, schedule, clearTimers]);

  // ==================== SHOT 2: 5 ZERO-FLICKER CUT-INS (WAIT FOR TAP) ====================
  useEffect(() => {
    if (shot !== 'shot2_cutins' || cutIdx < 0) return undefined;
    const cut = CUTINS[cutIdx];
    if (!cut) return undefined;

    boscoSlumpedRef.current = false;
    setBoscoSlumped(false);
    playCutinSlash(cutIdx);

    if (cut.slumps) {
      schedule(() => {
        triggerBoscoSlump();
      }, 1050);
    }

    return () => clearTimers();
  }, [shot, cutIdx, schedule, clearTimers, triggerBoscoSlump]);

  // ==================== SHOT 4: RAISE HAND AFTER POS CROSS-FADE ====================
  useEffect(() => {
    if (shot !== 'shot4_pos_tap') {
      setHandRaised(false);
      setPosCanContinue(false);
      return undefined;
    }
    const t = schedule(() => setHandRaised(true), 420);
    return () => clearTimeout(t);
  }, [shot, schedule]);

  // ==================== SHOT 5: ZOOM INTO TABLETOP PHONE -> TIME BRIDGE ====================
  useEffect(() => {
    if (shot !== 'shot5_phone_zoom') return undefined;
    setPhoneBuzzing(true);
    playPhoneBuzz();
    vibrate([60, 30, 80]);

    schedule(() => {
      setPhoneBuzzing(false);
      setShot('time_bridge');
    }, 950);

    return () => clearTimers();
  }, [shot, schedule, clearTimers]);

  // ==================== LOCK SCREEN -> FACE ID UNLOCK -> WHATSAPP (1.35s) ====================
  useEffect(() => {
    if (shot !== 'lockscreen') return undefined;
    schedule(() => {
      setFaceUnlocked(true);
      playFaceIdUnlock();
      vibrate(25);
    }, 550);

    schedule(() => {
      setLockSliding(true);
    }, 880);

    schedule(() => {
      setShot('first_message');
    }, 1350);

    return () => clearTimers();
  }, [shot, schedule, clearTimers]);

  const handleSkip = (e) => {
    e?.stopPropagation();
    if (finishedRef.current) return;
    finishedRef.current = true;
    unlockAudio();
    clearTimers();
    stopTypingInterval();
    const fallback = OPENING_CHOICES[0];
    onComplete({
      skipped: true,
      openingChoice: fallback,
      preMessages: [...PRE_CHAT_HISTORY, buildSentIntroMsg(fallback, 'blue')],
    });
  };

  // Strict tap-to-advance handler across Shots 1, 2, 3, post-tap Shot 4, and Time Bridge
  const handleAdvanceTap = () => {
    unlockAudio();
    if (shot === 'shot1_establish') {
      if (!billPivotShown) {
        clearTimers();
        if (!billShown) {
          setBillShown(true);
          playBillSlam();
          vibrate(45);
        }
        setBillPivotShown(true);
      } else if (!typingDone) {
        completeTypingImmediately();
      } else {
        enterShot2Cutins();
      }
    } else if (shot === 'shot2_cutins' && cutIdx >= 0) {
      const cut = CUTINS[cutIdx];
      if (!typingDone) {
        completeTypingImmediately();
        if (cut?.slumps) {
          triggerBoscoSlump();
        }
      } else {
        clearTimers();
        if (cutIdx + 1 < CUTINS.length) {
          setCutIdx((i) => i + 1);
        } else {
          setCutIdx(CUTINS.length);
          setShot('shot3_silence');
        }
      }
    } else if (shot === 'shot3_silence') {
      if (!typingDone) {
        completeTypingImmediately();
      } else {
        clearTimers();
        setShot('shot4_pos_tap');
      }
    } else if (shot === 'shot4_pos_tap' && posCanContinue) {
      clearTimers();
      setShot('shot5_phone_zoom');
    } else if (shot === 'time_bridge') {
      if (!typingDone) {
        completeTypingImmediately();
      } else {
        clearTimers();
        setShot('lockscreen');
      }
    }
  };

  // Shot 4: Trigger card tap onto POS terminal (wait for user tap after SMS!)
  const triggerCardTap = useCallback(
    (e) => {
      e?.stopPropagation?.();
      if (shot !== 'shot4_pos_tap' || approved) return;
      unlockAudio();
      stopTypingInterval();
      setApproved(true);
      setIsDragging(false);
      setDragY(-148);
      setNfcRipple(true);
      playPosBeep();

      schedule(() => {
        setBankSmsVisible(true);
        playHeartacheThud();
        vibrate(110);
      }, 300);

      schedule(() => {
        setPosCanContinue(true);
      }, 850);
    },
    [shot, approved, schedule, stopTypingInterval]
  );

  const handlePointerDown = (e) => {
    if (shot !== 'shot4_pos_tap' || !handRaised || approved) return;
    dragStartYRef.current = e.clientY;
    draggedEnoughRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || shot !== 'shot4_pos_tap' || approved) return;
    const dy = Math.min(24, Math.max(-185, e.clientY - dragStartYRef.current));
    setDragY(dy);
    if (dy <= -62) {
      draggedEnoughRef.current = true;
      triggerCardTap();
    }
  };

  const handlePointerUp = () => {
    if (shot !== 'shot4_pos_tap' || approved) return;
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

  // Stage 6: Send first message inside WhatsApp
  const handleSendFirstMessage = () => {
    if (sentStage !== 'idle' || finishedRef.current) return;
    unlockAudio();
    playMessageSent();
    vibrate(20);
    setSentStage('gray');

    schedule(() => {
      setSentStage('blue_typing');
      vibrate(25);
    }, 800);

    schedule(() => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onComplete({
        skipped: false,
        openingChoice: selectedChoice,
        preMessages: [...PRE_CHAT_HISTORY, buildSentIntroMsg(selectedChoice, 'blue')],
      });
    }, 1350);
  };

  const showLetterbox =
    shot !== 'cover' && shot !== 'time_bridge' && shot !== 'first_message' && !lockSliding;
  const activeCut = shot === 'shot2_cutins' && cutIdx >= 0 ? CUTINS[cutIdx] : null;
  const activeSuspect = COVER_SUSPECTS[spotlightIdx] || COVER_SUSPECTS[0];
  const bgBlurred = shot === 'shot2_cutins';
  const bgDimSilence = shot === 'shot3_silence';
  const isPosShot = shot === 'shot4_pos_tap';
  const isPhoneZoom = shot === 'shot5_phone_zoom';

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

  const canTapStage =
    shot === 'shot1_establish' ||
    shot === 'shot2_cutins' ||
    shot === 'shot3_silence' ||
    (shot === 'shot4_pos_tap' && posCanContinue) ||
    shot === 'time_bridge';

  // ==================== FULLSCREEN WHATSAPP (AND LOCKSCREEN SLIDING UP OFF IT) ====================
  if (shot === 'first_message' || lockSliding) {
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
                      onClick={() => setSelectedChoice(ch)}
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
        {shot === 'lockscreen' && lockSliding && (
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

  // ==================== ANIMATED COVER + 5-SHOT CINEMA INTRO ====================
  return (
    <div
      onClick={canTapStage ? handleAdvanceTap : undefined}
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
          {shot === 'shot1_establish' && '23:15 • 銅鑼灣「滾得奢」VIP 房'}
          {shot === 'shot2_cutins' &&
            `23:16 • 全員散水 (${Math.max(1, Math.min(CUTINS.length, cutIdx + 1))}/${CUTINS.length})`}
          {shot === 'shot3_silence' && '23:17 • 銅鑼灣「滾得奢」VIP 房'}
          {shot === 'shot4_pos_tap' && '23:18 • 侍應遞過 POS 終端機'}
          {shot === 'shot5_phone_zoom' && '23:30 • 銀行 SMS 震動'}
          {shot === 'lockscreen' && '23:30 • iPhone'}
        </div>
      </div>
      <div
        className={`pointer-events-none absolute bottom-0 left-0 right-0 h-12 bg-black z-[92] transition-transform duration-500 flex items-center justify-end px-4 ${
          showLetterbox ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        {(shot === 'shot1_establish' || shot === 'shot2_cutins' || shot === 'shot3_silence') && (
          <span
            className={`text-[10.5px] font-bold tracking-wide ${
              typingDone ? 'text-amber-300 anim-tap-bounce' : 'text-white/55'
            }`}
          >
            {typingDone ? '輕撳畫面繼續 ▼' : '打字中…輕撳直接顯示'}
          </span>
        )}
        {shot === 'shot4_pos_tap' && posCanContinue && (
          <span className="text-[10.5px] font-bold tracking-wide text-amber-300 anim-tap-bounce">
            輕撳畫面繼續 ▼
          </span>
        )}
      </div>

      {/* LAYER 1: Compressed WebP VIP Hotpot Room Background */}
      <div
        className={`absolute inset-0 transition-all duration-700 ${
          isPhoneZoom ? 'anim-phone-zoom' : ''
        }`}
        style={{
          transformOrigin: '80% 85%',
        }}
      >
        <img
          src="/assets/intro/bg_vip_room.webp"
          alt="滾得奢 VIP 火鍋房"
          draggable={false}
          className={`w-full h-full object-cover transition-all duration-700 ${
            !isPhoneZoom && !isPosShot ? 'anim-ken-burns' : ''
          } ${
            shot === 'cover'
              ? 'brightness-[0.72] contrast-[1.06]'
              : bgBlurred
                ? 'blur-[2.5px] brightness-[0.68]'
                : bgDimSilence
                  ? 'brightness-[0.78] saturate-[0.76]'
                  : 'brightness-[0.98]'
          }`}
        />

        {/* Rising translucent CSS hotpot steam over the real pot (also active on cover!) */}
        {!isPosShot && (
          <div className="pointer-events-none absolute left-[30%] top-[43%] w-[40%] h-[18%] overflow-visible">
            <div className="steam-1 absolute left-[18%] bottom-0 w-10 h-20 rounded-full bg-white/28 blur-md" />
            <div className="steam-2 absolute left-[46%] bottom-1 w-12 h-24 rounded-full bg-white/24 blur-lg" />
            <div className="steam-3 absolute left-[68%] bottom-0 w-9 h-20 rounded-full bg-white/24 blur-md" />
          </div>
        )}

        {/* Glowing buzzing notification spot on bottom-right tabletop iPhone during Shot 5 */}
        {isPhoneZoom && (
          <div
            className={`pointer-events-none absolute left-[67%] top-[79%] w-[22%] h-[12%] rounded-2xl border-2 border-sky-200/90 bg-sky-200/35 blur-[2px] shadow-[0_0_40px_rgba(125,211,252,0.95)] ${
              phoneBuzzing ? 'anim-phone-table-buzz' : ''
            }`}
          />
        )}
      </div>

      {/* LAYER 2: Permanently Mounted Waiter POS Cross-Fade (0.6s transition, zero flash) */}
      <div
        className={`absolute inset-0 z-10 transition-opacity duration-[600ms] ease-out ${
          isPosShot ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <img
          src="/assets/intro/pov_waiter_pos.webp"
          alt="侍應遞上 HKD 8,000.00 POS 機"
          draggable={false}
          className="w-full h-full object-cover"
        />

        {/* Guide caption under top letterbox before card tap */}
        {isPosShot && !approved && (
          <div className="pointer-events-none absolute top-14 left-4 right-4 z-30 flex justify-center">
            <div className="px-3.5 py-2 rounded-2xl bg-black/75 backdrop-blur-md border border-amber-300/35 text-[12px] font-bold text-amber-100 text-center shadow-xl min-h-[36px]">
              {typedText}
              {!typingDone && (
                <span className="inline-block w-1.5 h-3.5 bg-amber-300 ml-0.5 align-middle animate-pulse" />
              )}
            </div>
          </div>
        )}

        {/* Pulsing NFC target ring directly over the POS green screen */}
        <button
          id="btn-pos-ring"
          type="button"
          disabled={!isPosShot || approved}
          onClick={triggerCardTap}
          className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-[148px] h-[76px] rounded-2xl flex items-center justify-center cursor-pointer bg-transparent border-0 z-20"
          aria-label="向上推／點擊拍卡 $8,000"
        >
          {!approved ? (
            <>
              <span className="anim-pos-nfc-pulse absolute inset-0 rounded-2xl border-2 border-emerald-300 bg-emerald-400/15" />
              <span className="px-2.5 py-1 rounded-full bg-black/80 border border-emerald-300/75 text-[10.5px] font-black text-emerald-200 whitespace-nowrap shadow-lg">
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

        {/* First-Person Right Hand holding real HUMAN ATM 8821 black card */}
        <div className="absolute inset-x-0 bottom-[18px] z-30 flex flex-col items-center pointer-events-none">
          <button
            id="btn-pov-card"
            type="button"
            disabled={!isPosShot || !handRaised || approved}
            onClick={handleCardClick}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            style={{
              touchAction: 'none',
              transform: !handRaised
                ? 'translate3d(0, 115%, 0) scale(0.95)'
                : `translate3d(0, ${dragY}px, 0) scale(${approved ? 0.86 : 1})`,
              transition: isDragging ? 'none' : 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`relative w-[258px] max-w-[74vw] aspect-square cursor-grab active:cursor-grabbing bg-transparent border-0 p-0 focus:outline-none drop-shadow-[0_22px_36px_rgba(0,0,0,0.85)] ${
              isPosShot && handRaised ? 'pointer-events-auto' : 'pointer-events-none'
            }`}
            aria-label="向上推或點擊右手拍卡 $8,000"
          >
            <img
              src="/assets/intro/pov_hand_card.webp"
              alt="右手持黑卡 HUMAN ATM 8821"
              draggable={false}
              className="w-full h-full object-contain pointer-events-none select-none"
            />
          </button>
        </div>

        {/* Bank SMS Notification sliding down from under letterbox bar */}
        {isPosShot && bankSmsVisible && (
          <div
            id="intro-bank-sms"
            className="anim-toast-drop pointer-events-none absolute top-14 left-3 right-3 z-[85] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#111827]/95 backdrop-blur-xl border border-red-400/65 shadow-2xl"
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

        {/* Pulsing wait-for-tap prompt after Bank SMS appears */}
        {isPosShot && posCanContinue && (
          <div className="pointer-events-none absolute inset-x-4 bottom-16 z-[86] flex justify-center">
            <div className="anim-tap-bounce px-4 py-2 rounded-full bg-black/85 backdrop-blur-md border border-amber-300/65 text-[12.5px] font-black text-amber-200 shadow-[0_8px_28px_rgba(0,0,0,0.85)]">
              已扣數 $8,000・輕撳畫面繼續 ▼
            </div>
          </div>
        )}
      </div>

      {/* LAYER 3: Pre-mounted Zero-Flicker Cut-in Stage (all 5 WebPs stay in DOM/GPU memory) */}
      <div
        className={`pointer-events-none absolute inset-0 z-30 flex flex-col justify-center transition-opacity duration-300 ${
          shot === 'shot2_cutins' ? 'opacity-100' : 'opacity-0'
        }`}
      >
        {/* High-contrast top status badge */}
        {activeCut && (
          <div className="absolute top-[60px] left-4 right-4 z-40 flex justify-center">
            <div
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0a0c12]/90 backdrop-blur-md border text-[11.5px] font-black text-white shadow-[0_8px_24px_rgba(0,0,0,0.75)] max-w-full"
              style={{ borderColor: activeCut.border }}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: activeCut.border }}
              />
              <span className="truncate">{activeCut.badge}</span>
            </div>
          </div>
        )}

        {/* Overlapping diagonal slash panels — never unmount images */}
        <div className="relative w-full h-[296px] sm:h-[316px]">
          {CUTINS.map((cut, idx) => {
            const isActive = shot === 'shot2_cutins' && idx === cutIdx;
            const isPast = cutIdx > idx;
            const skew = cut.side === 'right' ? '-8deg' : '8deg';
            const unSkew = cut.side === 'right' ? '8deg' : '-8deg';
            let tx = cut.side === 'right' ? '118%' : '-118%';
            if (isActive) {
              tx = '0%';
            } else if (isPast) {
              tx = cut.side === 'right' ? '-118%' : '118%';
            }

            return (
              <div
                key={cut.id}
                className="absolute top-0 left-[-6%] w-[112%] h-full overflow-hidden border-y-[4px] shadow-[0_24px_70px_rgba(0,0,0,0.9)]"
                style={{
                  background: cut.bgGrad,
                  borderColor: cut.border,
                  transform: `translate3d(${tx}, 0, 0) skewX(${skew})`,
                  opacity: isActive ? 1 : 0,
                  zIndex: isActive ? 30 : isPast ? 20 : 10,
                  transition:
                    'transform 380ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease',
                  willChange: 'transform, opacity',
                }}
              >
                <div className="absolute inset-0 speed-lines-bg opacity-65" />

                <div
                  className="absolute inset-0"
                  style={{ transform: `skewX(${unSkew})` }}
                >
                  <div
                    className={`absolute inset-0 flex items-end justify-center ${
                      cut.slumps && isActive && boscoSlumped
                        ? 'anim-bosco-slump'
                        : isActive
                          ? 'anim-cutin-push'
                          : ''
                    }`}
                  >
                    <img
                      src={cut.img}
                      alt={cut.speaker}
                      draggable={false}
                      decoding="sync"
                      className={`absolute select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)] ${cut.imgClass}`}
                    />

                    {/* Hayden 4-point white star glint flashing across glasses lens */}
                    {cut.lensGlint && isActive && (
                      <svg
                        viewBox="0 0 60 60"
                        className="anim-lens-glint absolute left-[45%] top-[28%] w-12 h-12 pointer-events-none"
                      >
                        <path
                          d="M30 0 L34 26 L60 30 L34 34 L30 60 L26 34 L0 30 L26 26 Z"
                          fill="#ffffff"
                          filter="drop-shadow(0 0 8px rgba(255,255,255,0.95))"
                        />
                      </svg>
                    )}
                  </div>

                  {/* Bosco floating Zzz when he slumps */}
                  {cut.slumps && isActive && boscoSlumped && (
                    <div className="anim-msg-pop absolute right-14 top-10 px-3 py-1 rounded-full bg-sky-950/90 border border-sky-300 text-sky-200 font-black text-[15px] shadow-xl">
                      Zzz... 🍺
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom translucent cinema typewriter dialogue bar (waits for tap!) */}
        {activeCut && (
          <div className="absolute bottom-[58px] left-4 right-4 z-40 rounded-2xl bg-black/84 backdrop-blur-md border border-white/15 px-4 py-3 shadow-2xl">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-[11px] font-black" style={{ color: activeCut.border }}>
                {activeCut.speaker}
              </span>
              {typingDone && (
                <span className="anim-tap-bounce text-[10.5px] font-black text-amber-300">
                  輕撳繼續 ▼
                </span>
              )}
            </div>
            <p className="text-[15px] font-extrabold text-white leading-snug min-h-[22px]">
              {typedText}
              {!typingDone && (
                <span className="inline-block w-1.5 h-4 bg-amber-300 ml-0.5 align-middle animate-pulse" />
              )}
            </p>
          </div>
        )}
      </div>

      {/* Shot 1: Crimson leather bill folder + causal pivot subtitle (waits for tap!) */}
      {shot === 'shot1_establish' && billShown && (
        <div
          className={`absolute inset-x-5 bottom-16 z-30 flex justify-center pointer-events-none transition-all duration-500 ease-out ${
            billPivotShown ? '-translate-y-16 scale-[0.9] opacity-90' : 'translate-y-0 scale-100 opacity-100'
          }`}
        >
          <div className="anim-bill-folder-rise w-full max-w-[300px] rounded-2xl bg-gradient-to-br from-[#6f121e] via-[#450a12] to-[#230509] border-2 border-amber-400/70 p-2.5 shadow-[0_24px_55px_rgba(0,0,0,0.88)]">
            <div className="rounded-xl thermal-paper px-4 py-3 text-center border border-stone-300">
              <div className="text-[10px] font-black tracking-[0.18em] text-stone-500">
                滾得奢 PRIVATE HOTPOT · VIP-08
              </div>
              <div className="border-t border-b border-dashed border-stone-400 my-1.5 py-1 flex justify-between text-[10.5px] font-mono-num text-stone-700">
                <span>8 PAX · 菜式＋加一＋雜費</span>
                <span>23:15</span>
              </div>
              <div className="font-mono-num text-[26px] font-black text-red-600 leading-none">
                HK$ 8,000.00
              </div>
            </div>
          </div>
        </div>
      )}

      {shot === 'shot1_establish' && billPivotShown && (
        <div className="anim-msg-pop absolute inset-x-4 bottom-16 z-40 flex justify-center pointer-events-none">
          <div className="rounded-2xl bg-black/84 backdrop-blur-md border border-amber-300/40 px-4 py-3 text-center shadow-2xl w-full max-w-[360px]">
            <p className="text-[14.5px] font-extrabold text-amber-100 leading-relaxed min-h-[24px]">
              {typedText}
              {!typingDone && (
                <span className="inline-block w-1.5 h-4 bg-amber-300 ml-0.5 align-middle animate-pulse" />
              )}
            </p>
            {typingDone && (
              <div className="anim-tap-bounce mt-1 text-[10.5px] font-black text-amber-300">
                輕撳繼續 ▼
              </div>
            )}
          </div>
        </div>
      )}

      {/* Shot 3: Desolate Silence Subtitle (waits for tap!) */}
      {shot === 'shot3_silence' && (
        <div className="pointer-events-none absolute inset-x-4 bottom-16 z-30 flex flex-col items-center gap-2.5">
          <div className="rounded-2xl bg-black/82 backdrop-blur-md border border-white/15 px-4 py-3 text-center shadow-2xl w-full max-w-[360px]">
            <p className="text-[14.5px] font-bold text-slate-100 leading-relaxed min-h-[24px]">
              {typedText}
              {!typingDone && (
                <span className="inline-block w-1.5 h-4 bg-white/80 ml-0.5 align-middle animate-pulse" />
              )}
            </p>
            {typingDone && (
              <div className="anim-tap-bounce mt-1 text-[10.5px] font-black text-amber-300">
                輕撳繼續 ▼
              </div>
            )}
          </div>
        </div>
      )}

      {/* STAGE 0: LIVING ANIME PROLOGUE COVER SCREEN */}
      {shot === 'cover' && (
        <div
          className={`absolute inset-0 z-[90] flex flex-col justify-between px-4 pt-12 pb-6 transition-opacity duration-300 ${
            coverExiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
          style={{
            background:
              'linear-gradient(180deg, rgba(6,5,8,0.82) 0%, rgba(6,5,8,0.22) 38%, rgba(6,5,8,0.45) 62%, rgba(4,3,6,0.95) 100%)',
          }}
        >
          {/* Floating warm amber/rose bokeh embers drifting up */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            {COVER_EMBERS.map((emb, i) => (
              <span
                key={i}
                className="anim-ember absolute rounded-full blur-[0.8px]"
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

          {/* Top-left unlocked endings gallery button */}
          {unlockedCount > 0 && (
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
                <span>已收集結局：{unlockedCount} / 6</span>
              </button>
            </div>
          )}

          {/* Top Title & Rolling $8,000 Odometer */}
          <div className="relative z-10 flex flex-col items-center text-center anim-cover-fade-in">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-amber-300/45 text-[10px] font-bold tracking-[0.14em] text-amber-200 mb-2.5">
              <span>銅鑼灣高空 VIP 房 • 真人真事改編</span>
            </div>

            <h1 className="text-[29px] sm:text-[32px] font-black tracking-tight text-white leading-tight drop-shadow-[0_6px_22px_rgba(0,0,0,0.9)]">
              《$8,000 地獄 AA 制》
            </h1>
            <p className="text-[13px] font-bold tracking-[0.24em] text-amber-300 mt-1 drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)]">
              人緣王拆數修羅場
            </p>

            {/* Rolling $8,000.00 Bill Odometer */}
            <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-black/62 backdrop-blur-md border border-red-400/55 shadow-[0_8px_24px_rgba(0,0,0,0.65)]">
              <span className="px-1.5 py-0.5 rounded bg-red-600/90 text-[9.5px] font-black tracking-wider text-white animate-pulse">
                HK$
              </span>
              <span className="font-mono-num text-[22px] font-black tracking-tight text-amber-200 leading-none">
                {odometerValue.toLocaleString('en-US')}.00
              </span>
              <span className="text-[10px] font-bold text-rose-300">待收</span>
            </div>
          </div>

          {/* Middle Animated 7-Suspect Spotlight + Kinetic Staggered 3-Line Premise */}
          <div className="relative z-10 my-auto flex flex-col items-center gap-2.5 pt-2">
            {/* Animated Excuse Bubble above active suspect */}
            <div className="min-h-[30px] flex items-center justify-center">
              <div
                key={activeSuspect.id}
                className="anim-suspect-bubble px-3 py-1 rounded-full bg-black/78 backdrop-blur-md border text-[11px] font-extrabold text-white shadow-xl"
                style={{ borderColor: activeSuspect.color }}
              >
                {activeSuspect.quote}
              </div>
            </div>

            {/* 7 Circular Anime Portraits Carousel */}
            <div className="flex items-center justify-center gap-1.5 px-2 py-1">
              {COVER_SUSPECTS.map((s, idx) => {
                const active = idx === spotlightIdx;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSpotlightIdx(idx);
                    }}
                    className={`rounded-full p-[2px] transition-all duration-300 cursor-pointer border-0 bg-transparent ${
                      active ? '-translate-y-1.5 scale-[1.18]' : 'opacity-72 scale-95'
                    }`}
                    style={{
                      boxShadow: active ? `0 0 18px ${s.color}cc, 0 0 0 2px ${s.color}` : 'none',
                    }}
                    aria-label={s.quote}
                  >
                    <CharacterAvatar charId={s.id} size={36} yoyoRevealed />
                  </button>
                );
              })}
            </div>

            {/* Kinetic Staggered 3-Line Premise Card */}
            <div className="w-full max-w-[356px] rounded-2xl bg-black/60 backdrop-blur-md border border-amber-200/22 px-4 py-3 space-y-1.5 text-[12.5px] text-slate-100 leading-[1.6] text-center shadow-[0_18px_46px_rgba(0,0,0,0.75)]">
              <p className="anim-premise-line" style={{ animationDelay: '0.2s' }}>
                今晚幫 Bianca 慶祝升職，8 個「Besties」訂咗銅鑼灣高空 VIP 房打邊爐。
              </p>
              <p
                className="anim-premise-line text-amber-200 font-bold"
                style={{ animationDelay: '0.55s' }}
              >
                和牛、象拔蚌、十四代樣樣叫齊……
              </p>
              <p className="anim-premise-line" style={{ animationDelay: '0.9s' }}>
                食到 23:15，侍應微笑拎住張單行入嚟。
              </p>
            </div>
          </div>

          {/* Bottom Gleaming 3D CTA + Interactive Sound Test Pill */}
          <div className="relative z-10 flex flex-col items-center gap-2 safe-pb">
            <button
              id="btn-cover-start"
              type="button"
              onClick={handleStartFromCover}
              className="relative overflow-hidden w-full max-w-[340px] py-3.5 px-5 rounded-2xl bg-gradient-to-b from-amber-400 via-amber-500 to-orange-600 border border-amber-200/75 text-[#1f1002] text-[16px] font-black tracking-wide shadow-[0_6px_0_#92400e,0_16px_38px_rgba(245,158,11,0.38)] active:translate-y-[4px] active:shadow-[0_2px_0_#92400e] transition cursor-pointer"
            >
              <span
                aria-hidden="true"
                className="anim-btn-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/55 to-transparent"
              />
              <span className="relative z-10">🍲 入席睇單（開啟音效）</span>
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
              <span className="text-[10.5px] font-semibold text-slate-300/80">
                純合成音效・零人聲
                {!assetsReady && <span className="ml-1.5 text-amber-200/75">・預載中…</span>}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Time & Location Bridge Intertitle (pure black screen, waits for tap!) */}
      {shot === 'time_bridge' && (
        <div className="pointer-events-none absolute inset-0 z-[87] bg-black flex flex-col items-center justify-center px-6 text-center">
          <p className="anim-cover-fade-in text-[15.5px] font-bold tracking-wide text-slate-100 leading-relaxed max-w-[320px] min-h-[48px]">
            {typedText}
            {!typingDone && (
              <span className="inline-block w-1.5 h-4 bg-amber-300 ml-0.5 align-middle animate-pulse" />
            )}
          </p>
          {typingDone && (
            <div className="anim-tap-bounce mt-6 px-4 py-1.5 rounded-full bg-white/10 border border-amber-300/50 text-[12px] font-black text-amber-200">
              輕撳解鎖手機 ▼
            </div>
          )}
        </div>
      )}

      {/* Lock Screen Overlay (brief 1.35s Face ID unlock sliding up into WhatsApp) */}
      {shot === 'lockscreen' && !lockSliding && (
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
