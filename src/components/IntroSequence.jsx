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
  playChairLeave,
  playFaceIdUnlock,
  playHeartacheThud,
  playLeatherSlap,
  playMessageSent,
  playPhoneBuzz,
  playPosBeep,
  playTableThud,
  playTypingTick,
  unlockAudio,
  vibrate,
} from '../utils/audio';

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
    img: '/assets/intro/cutin_bianca.png',
    speaker: 'Bianca (升職壽星🎂)',
    line: '哎呀我去補個妝先～💅',
    side: 'right',
    bgGrad: 'linear-gradient(125deg, #500724 0%, #9d174d 55%, #1e0a14 100%)',
    border: '#f472b6',
    imgClass: 'h-[118%] max-w-none right-2 bottom-[-8%]',
  },
  {
    id: 'hayden',
    img: '/assets/intro/cutin_hayden.png',
    speaker: 'Hayden (金融Bro🥩)',
    line: '喂老細搵我聽個 call！📱',
    side: 'left',
    bgGrad: 'linear-gradient(125deg, #0f172a 0%, #1e3a8a 58%, #091124 100%)',
    border: '#60a5fa',
    imgClass: 'h-[118%] max-w-none left-0 bottom-[-10%]',
    lensGlint: true,
  },
  {
    id: 'jayden_yoyo',
    img: '/assets/intro/cutin_jayden_yoyo.png',
    speaker: 'Jayden & Yoyo',
    line: '我哋落樓攞車先！🚗',
    side: 'right',
    bgGrad: 'linear-gradient(125deg, #431407 0%, #9a3412 52%, #500724 100%)',
    border: '#fb923c',
    imgClass: 'w-[106%] max-w-none left-1/2 -translate-x-1/2 bottom-[-4%]',
  },
  {
    id: 'ceci_queena',
    img: '/assets/intro/cutin_ceci_queena.png',
    speaker: 'Ceci & Queena',
    line: '去鏡前影埋張 OOTD！📸',
    side: 'left',
    bgGrad: 'linear-gradient(125deg, #052e16 0%, #166534 50%, #78350f 100%)',
    border: '#4ade80',
    imgClass: 'w-[108%] max-w-none left-1/2 -translate-x-1/2 bottom-[-4%]',
  },
  {
    id: 'bosco',
    img: '/assets/intro/cutin_bosco.png',
    speaker: 'Bosco (扮醉大爺🍺)',
    line: '唔…我仲飲得……Zzz 🍺',
    side: 'right',
    bgGrad: 'linear-gradient(125deg, #0c4a6e 0%, #075985 55%, #09131c 100%)',
    border: '#38bdf8',
    imgClass: 'h-[114%] max-w-none left-1/2 -translate-x-1/2 bottom-[-6%]',
    slumps: true,
  },
];

const SILENCE_LINE = '……成間 VIP 房靜晒，得返你一個坐定定。';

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
}) {
  // 'shot1_establish' | 'shot2_cutins' | 'shot3_silence' | 'shot4_pos_tap' | 'shot5_phone_zoom' | 'lockscreen' | 'first_message'
  const [shot, setShot] = useState('shot1_establish');
  const [billShown, setBillShown] = useState(false);
  const [cutIdx, setCutIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [boscoSlumped, setBoscoSlumped] = useState(false);
  const [microShake, setMicroShake] = useState(false);

  // Shot 4: POS cross-fade + First-Person card tap
  const [posReady, setPosReady] = useState(false);
  const [approved, setApproved] = useState(false);
  const [bankSmsVisible, setBankSmsVisible] = useState(false);
  const [nfcRipple, setNfcRipple] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef(0);
  const draggedEnoughRef = useRef(false);

  // Shot 5: Zoom into tabletop phone -> Lock Screen -> WhatsApp
  const [phoneBuzzing, setPhoneBuzzing] = useState(false);
  const [faceUnlocked, setFaceUnlocked] = useState(false);
  const [lockSliding, setLockSliding] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState(OPENING_CHOICES[0]);
  const [sentStage, setSentStage] = useState('idle'); // 'idle' | 'gray' | 'blue_typing'

  const timersRef = useRef([]);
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

  useEffect(() => () => clearTimers(), [clearTimers]);

  // Preload all 8 anime assets immediately for 60fps stutter-free playback
  useEffect(() => {
    const urls = [
      '/assets/intro/bg_vip_room.jpg',
      '/assets/intro/pov_waiter_pos.jpg',
      '/assets/intro/cutin_bianca.png',
      '/assets/intro/cutin_hayden.png',
      '/assets/intro/cutin_jayden_yoyo.png',
      '/assets/intro/cutin_ceci_queena.png',
      '/assets/intro/cutin_bosco.png',
      '/assets/intro/pov_hand_card.png',
    ];
    urls.forEach((u) => {
      const img = new window.Image();
      img.src = u;
    });
  }, []);

  // Reusable typewriter driver
  useEffect(() => {
    let target = '';
    if (shot === 'shot2_cutins' && CUTINS[cutIdx]) target = CUTINS[cutIdx].line;
    if (shot === 'shot3_silence') target = SILENCE_LINE;
    if (!target) {
      setTypedText('');
      return undefined;
    }

    const chars = Array.from(target);
    let i = 0;
    setTypedText('');
    const iv = setInterval(() => {
      i += 1;
      setTypedText(chars.slice(0, i).join(''));
      if (i % 2 === 1 && shot === 'shot2_cutins') {
        playTypingTick();
      }
      if (i >= chars.length) {
        clearInterval(iv);
      }
    }, shot === 'shot3_silence' ? 58 : 42);

    return () => clearInterval(iv);
  }, [shot, cutIdx]);

  // ==================== SHOT 1: ESTABLISH VIP ROOM + BILL IMPACT (0.0s - 3.0s) ====================
  useEffect(() => {
    if (shot !== 'shot1_establish') return undefined;
    schedule(() => {
      setBillShown(true);
      setMicroShake(true);
      playLeatherSlap();
      playTableThud();
      vibrate(55);
      schedule(() => setMicroShake(false), 300);
    }, 980);

    schedule(() => {
      setCutIdx(0);
      setShot('shot2_cutins');
    }, 3000);

    return () => clearTimers();
  }, [shot, schedule, clearTimers]);

  // ==================== SHOT 2: 5 ANIME SLASH CUT-INS (2.4s EACH = 12.0s) ====================
  useEffect(() => {
    if (shot !== 'shot2_cutins') return undefined;
    const cut = CUTINS[cutIdx];
    if (!cut) return undefined;

    setBoscoSlumped(false);
    playChairLeave(cutIdx);

    if (cut.slumps) {
      schedule(() => {
        setBoscoSlumped(true);
        setMicroShake(true);
        playTableThud();
        vibrate([60, 30, 80]);
        schedule(() => setMicroShake(false), 360);
      }, 1400);
    }

    schedule(() => {
      if (cutIdx + 1 < CUTINS.length) {
        setCutIdx((i) => i + 1);
      } else {
        setShot('shot3_silence');
      }
    }, 2400);

    return () => clearTimers();
  }, [shot, cutIdx, schedule, clearTimers]);

  // ==================== SHOT 3: DEAD SILENCE BEAT (2.5s) ====================
  useEffect(() => {
    if (shot !== 'shot3_silence') return undefined;
    schedule(() => {
      setShot('shot4_pos_tap');
    }, 2500);
    return () => clearTimers();
  }, [shot, schedule, clearTimers]);

  // ==================== SHOT 4: CROSS-FADE INTO WAITER POS ====================
  useEffect(() => {
    if (shot !== 'shot4_pos_tap') return undefined;
    const t = setTimeout(() => setPosReady(true), 60);
    return () => clearTimeout(t);
  }, [shot]);

  // ==================== SHOT 5: ZOOM INTO TABLETOP PHONE -> LOCK SCREEN ====================
  useEffect(() => {
    if (shot !== 'shot5_phone_zoom') return undefined;
    setPhoneBuzzing(true);
    playPhoneBuzz();
    vibrate([70, 35, 90]);

    schedule(() => {
      setPhoneBuzzing(false);
      setShot('lockscreen');
    }, 1150);

    return () => clearTimers();
  }, [shot, schedule, clearTimers]);

  // ==================== LOCK SCREEN -> FACE ID UNLOCK -> WHATSAPP ====================
  useEffect(() => {
    if (shot !== 'lockscreen') return undefined;
    schedule(() => {
      setFaceUnlocked(true);
      playFaceIdUnlock();
      vibrate(25);
    }, 650);

    schedule(() => {
      setLockSliding(true);
    }, 1020);

    schedule(() => {
      setShot('first_message');
    }, 1580);

    return () => clearTimers();
  }, [shot, schedule, clearTimers]);

  const handleSkip = (e) => {
    e?.stopPropagation();
    if (finishedRef.current) return;
    finishedRef.current = true;
    unlockAudio();
    clearTimers();
    const fallback = OPENING_CHOICES[0];
    onComplete({
      skipped: true,
      openingChoice: fallback,
      preMessages: [...PRE_CHAT_HISTORY, buildSentIntroMsg(fallback, 'blue')],
    });
  };

  // Tap-to-accelerate during Shots 1–3
  const handleAdvanceTap = () => {
    unlockAudio();
    if (shot === 'shot1_establish') {
      clearTimers();
      setCutIdx(0);
      setShot('shot2_cutins');
    } else if (shot === 'shot2_cutins') {
      clearTimers();
      if (cutIdx + 1 < CUTINS.length) {
        setCutIdx((i) => i + 1);
      } else {
        setShot('shot3_silence');
      }
    } else if (shot === 'shot3_silence') {
      clearTimers();
      setShot('shot4_pos_tap');
    }
  };

  // Shot 4: Trigger card tap onto POS terminal
  const triggerCardTap = useCallback(() => {
    if (shot !== 'shot4_pos_tap' || approved) return;
    unlockAudio();
    setApproved(true);
    setIsDragging(false);
    setDragY(-148);
    setNfcRipple(true);
    playPosBeep();
    vibrate([45, 25, 70]);

    schedule(() => {
      setBankSmsVisible(true);
      playHeartacheThud();
      vibrate(110);
    }, 320);

    schedule(() => {
      setShot('shot5_phone_zoom');
    }, 1820);
  }, [shot, approved, schedule]);

  const handlePointerDown = (e) => {
    if (shot !== 'shot4_pos_tap' || approved) return;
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

  const handleCardClick = () => {
    if (draggedEnoughRef.current) return;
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
    }, 1450);
  };

  const showLetterbox = shot !== 'first_message' && !lockSliding;
  const activeCut = shot === 'shot2_cutins' ? CUTINS[cutIdx] : null;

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
        {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-300" />}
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
              src="/assets/intro/bg_vip_room.jpg"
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
        <div className="safe-pb shrink-0 bg-[#111b21] border-t border-white/10 px-2.5 pt-2.5 pb-2 space-y-2">
          {sentStage === 'idle' ? (
            <>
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

  // ==================== CINEMA 5-SHOT INTRO WITH 2.35:1 LETTERBOX ====================
  const bgBlurred = shot === 'shot2_cutins';
  const bgDimSilence = shot === 'shot3_silence';
  const isPosShot = shot === 'shot4_pos_tap';
  const isPhoneZoom = shot === 'shot5_phone_zoom';

  return (
    <div
      onClick={
        shot === 'shot1_establish' || shot === 'shot2_cutins' || shot === 'shot3_silence'
          ? handleAdvanceTap
          : undefined
      }
      className={`flex-1 relative overflow-hidden bg-[#060508] text-white ${
        microShake ? 'anim-shake-light' : ''
      }`}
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
          {shot === 'shot2_cutins' && `23:16 • 全員散水 (${cutIdx + 1}/${CUTINS.length})`}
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
          <span className="text-[10px] font-bold text-white/55 tracking-wide">
            輕撳畫面加速 ›
          </span>
        )}
      </div>

      {/* LAYER 1: Real High-Detail VIP Hotpot Room Background (bg_vip_room.jpg) */}
      <div
        className={`absolute inset-0 transition-all duration-700 ${
          isPhoneZoom ? 'anim-phone-zoom' : ''
        }`}
        style={{
          transformOrigin: '80% 85%',
        }}
      >
        <img
          src="/assets/intro/bg_vip_room.jpg"
          alt="滾得奢 VIP 火鍋房"
          draggable={false}
          className={`w-full h-full object-cover transition-all duration-700 ${
            !isPhoneZoom && !isPosShot ? 'anim-ken-burns' : ''
          } ${
            bgBlurred
              ? 'blur-[2.5px] brightness-[0.68]'
              : bgDimSilence
                ? 'brightness-[0.76] saturate-[0.72]'
                : 'brightness-[0.98]'
          }`}
        />

        {/* Rising translucent CSS hotpot steam over the real pot */}
        {!isPosShot && (
          <div className="pointer-events-none absolute left-[30%] top-[43%] w-[40%] h-[18%] overflow-visible">
            <div className="steam-1 absolute left-[18%] bottom-0 w-10 h-20 rounded-full bg-white/25 blur-md" />
            <div className="steam-2 absolute left-[46%] bottom-1 w-12 h-24 rounded-full bg-white/22 blur-lg" />
            <div className="steam-3 absolute left-[68%] bottom-0 w-9 h-20 rounded-full bg-white/22 blur-md" />
          </div>
        )}

        {/* Glowing buzzing notification spot on real bottom-right tabletop iPhone during Shot 5 */}
        {isPhoneZoom && (
          <div
            className={`pointer-events-none absolute left-[67%] top-[79%] w-[22%] h-[12%] rounded-2xl border-2 border-sky-200/90 bg-sky-200/35 blur-[2px] shadow-[0_0_40px_rgba(125,211,252,0.95)] ${
              phoneBuzzing ? 'anim-phone-table-buzz' : ''
            }`}
          />
        )}
      </div>

      {/* LAYER 2: Shot 4 Cross-fade into Real Waiter Holding POS (pov_waiter_pos.jpg) */}
      {isPosShot && (
        <div
          className={`absolute inset-0 z-10 transition-opacity duration-[600ms] ease-out ${
            posReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <img
            src="/assets/intro/pov_waiter_pos.jpg"
            alt="侍應遞上 HKD 8,000.00 POS 機"
            draggable={false}
            className="w-full h-full object-cover"
          />

          {/* Pulsing NFC target ring directly over the POS green screen */}
          <button
            id="btn-pos-ring"
            type="button"
            disabled={approved}
            onClick={triggerCardTap}
            className="absolute left-1/2 top-[60%] -translate-x-1/2 -translate-y-1/2 w-[112px] h-[72px] rounded-2xl flex items-center justify-center cursor-pointer bg-transparent border-0 z-20"
            aria-label="輕觸拍卡 $8,000"
          >
            {!approved ? (
              <>
                <span className="anim-pos-nfc-pulse absolute inset-0 rounded-2xl border-2 border-emerald-300 bg-emerald-400/15" />
                <span className="px-2 py-0.5 rounded-full bg-black/75 border border-emerald-300/70 text-[10px] font-black text-emerald-200 whitespace-nowrap shadow-lg">
                  輕觸／上推拍卡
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
                <div className="anim-msg-pop px-3 py-1 rounded-xl bg-emerald-600/95 border-2 border-emerald-100 shadow-[0_0_26px_rgba(16,185,129,0.95)] flex items-center gap-1 text-white font-black text-[13px] -rotate-6">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>APPROVED</span>
                </div>
              </>
            )}
          </button>

          {/* First-Person Right Hand holding real HUMAN ATM 8821 black card (pov_hand_card.png) */}
          <div className="absolute inset-x-0 bottom-[18px] z-30 flex flex-col items-center pointer-events-none">
            <button
              id="btn-pov-card"
              type="button"
              disabled={approved}
              onClick={handleCardClick}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              style={{
                touchAction: 'none',
                transform: `translate3d(0, ${dragY}px, 0) scale(${approved ? 0.86 : 1})`,
                transition: isDragging ? 'none' : 'transform 0.36s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-auto relative w-[258px] max-w-[74vw] aspect-square cursor-grab active:cursor-grabbing bg-transparent border-0 p-0 focus:outline-none drop-shadow-[0_22px_36px_rgba(0,0,0,0.85)]"
              aria-label="向上拖或點擊右手拍卡"
            >
              <img
                src="/assets/intro/pov_hand_card.png"
                alt="右手持黑卡 HUMAN ATM 8821"
                draggable={false}
                className="w-full h-full object-contain pointer-events-none select-none"
              />
            </button>
          </div>

          {/* Bank SMS Notification sliding down from under letterbox bar */}
          {bankSmsVisible && (
            <div
              id="intro-bank-sms"
              className="anim-toast-drop absolute top-14 left-3 right-3 z-[85] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#111827]/95 backdrop-blur-xl border border-red-400/60 shadow-2xl"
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
                  【銀行通知】閣下尾數 8821 信用卡已簽賬 HKD 8,000.00
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Shot 1: Crimson leather bill folder close-up card rising at 1.0s */}
      {shot === 'shot1_establish' && billShown && (
        <div className="absolute inset-x-5 bottom-16 z-30 flex justify-center pointer-events-none">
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

      {/* Shot 2: Persona-5 Style Diagonal Cut-in Slash Panels (5 Cuts × 2.4s) */}
      {activeCut && (
        <div key={activeCut.id} className="pointer-events-none absolute inset-0 z-30 flex flex-col justify-center">
          {/* Diagonal slash frame */}
          <div
            className={`relative w-[112%] -ml-[6%] h-[335px] overflow-hidden border-y-[4px] border-amber-300 shadow-[0_24px_70px_rgba(0,0,0,0.9)] ${
              activeCut.side === 'right' ? 'anim-cutin-right' : 'anim-cutin-left'
            }`}
            style={{ background: activeCut.bgGrad, borderColor: activeCut.border }}
          >
            {/* Animated diagonal speed lines */}
            <div className="absolute inset-0 speed-lines-bg opacity-65" />

            {/* Un-skew container for crisp upright anime portrait */}
            <div
              className="absolute inset-0"
              style={{
                transform: activeCut.side === 'right' ? 'skewX(8deg)' : 'skewX(-8deg)',
              }}
            >
              <div
                className={`absolute inset-0 flex items-end justify-center ${
                  activeCut.slumps && boscoSlumped ? 'anim-bosco-slump' : 'anim-cutin-push'
                }`}
              >
                <img
                  src={activeCut.img}
                  alt={activeCut.speaker}
                  draggable={false}
                  className={`absolute select-none pointer-events-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)] ${activeCut.imgClass}`}
                />

                {/* Hayden 4-point white star glint flashing across his glasses lens */}
                {activeCut.lensGlint && (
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

              {/* Bosco floating Zzz when he slumps at 1.4s */}
              {activeCut.slumps && boscoSlumped && (
                <div className="anim-msg-pop absolute right-14 top-10 px-3 py-1 rounded-full bg-sky-950/90 border border-sky-300 text-sky-200 font-black text-[15px] shadow-xl">
                  Zzz... 🍺
                </div>
              )}
            </div>
          </div>

          {/* Bottom translucent cinema typewriter dialogue bar */}
          <div className="absolute bottom-14 left-4 right-4 z-40 rounded-2xl bg-black/78 backdrop-blur-md border border-white/15 px-4 py-3 shadow-2xl">
            <div className="text-[11px] font-black mb-0.5" style={{ color: activeCut.border }}>
              {activeCut.speaker}
            </div>
            <p className="text-[15px] font-extrabold text-white leading-snug min-h-[22px]">
              {typedText}
              <span className="inline-block w-1.5 h-4 bg-amber-300 ml-0.5 align-middle animate-pulse" />
            </p>
          </div>
        </div>
      )}

      {/* Shot 3: Desolate Silence Subtitle */}
      {shot === 'shot3_silence' && (
        <div className="absolute inset-x-4 bottom-16 z-30 flex flex-col items-center gap-2.5">
          <div className="rounded-2xl bg-black/75 backdrop-blur-md border border-white/15 px-4 py-3 text-center shadow-2xl w-full max-w-[360px]">
            <p className="text-[14.5px] font-bold text-slate-100 leading-relaxed min-h-[24px]">
              {typedText}
              <span className="inline-block w-1.5 h-4 bg-white/80 ml-0.5 align-middle animate-pulse" />
            </p>
          </div>
          {unlockedCount > 0 && (
            <button
              id="btn-open-gallery"
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenGallery();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/60 border border-white/20 text-[10.5px] font-semibold text-amber-200 cursor-pointer active:scale-95"
            >
              <Trophy className="w-3 h-3 text-amber-400" />
              <span>已收集結局：{unlockedCount} / 6</span>
            </button>
          )}
        </div>
      )}

      {/* Lock Screen Overlay (before sliding up directly into WhatsApp) */}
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
