import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCheck,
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
  FirstPersonCardHand,
  FirstPersonPickupHands,
  ForegroundTabletopLayer,
  SeatedCharactersLayer,
  VipRoomBackdrop,
  WaiterPosOverlay,
} from './IntroPovScenes';
import {
  playChairLeave,
  playFaceIdUnlock,
  playHeartacheThud,
  playLeatherSlap,
  playMessageSent,
  playPhoneBuzz,
  playPosBeep,
  playReceiptPrint,
  playTableThud,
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
  // 'shot1_table' | 'shot2_waiter' | 'shot3_tap_card' | 'shot3_phone_buzz' | 'shot4_pickup' | 'first_message'
  const [shot, setShot] = useState('shot1_table');

  // Camera pan/tilt state
  const [camPose, setCamPose] = useState({ x: 0, y: 0, scale: 1.03, blur: 0 });
  const [microShake, setMicroShake] = useState(false);

  // Shot 1 scene state
  const [waiterHandActive, setWaiterHandActive] = useState(false);
  const [billPlaced, setBillPlaced] = useState(false);
  const [departedIds, setDepartedIds] = useState([]);
  const [activeBubble, setActiveBubble] = useState(null);
  const [boscoCollapsed, setBoscoCollapsed] = useState(false);
  const [captionVisible, setCaptionVisible] = useState(false);

  // Shot 2 & 3 POS + First-Person Right Hand Card interaction
  const [approved, setApproved] = useState(false);
  const [receiptPrinted, setReceiptPrinted] = useState(false);
  const [nfcRipple, setNfcRipple] = useState(false);
  const [dragY, setDragY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartYRef = useRef(0);
  const draggedEnoughRef = useRef(false);

  // Tabletop phone state
  const [phoneLit, setPhoneLit] = useState(false);
  const [phoneBuzzing, setPhoneBuzzing] = useState(false);

  // Shot 4 Lockscreen pickup -> WhatsApp state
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

  // ==================== SHOT 1: FIRST-PERSON AT ROUND TABLE, WATCH FRIENDS FLEE ====================
  useEffect(() => {
    if (shot !== 'shot1_table') return undefined;

    // 0.25s: White-gloved waiter hand places red leather bill folder on marble table
    schedule(() => {
      setWaiterHandActive(true);
      setBillPlaced(true);
      playLeatherSlap();
    }, 250);

    schedule(() => setWaiterHandActive(false), 1300);

    // 1.05s: Camera pans subtly right -> Bianca stands & exits
    schedule(() => {
      setCamPose({ x: -12, y: 0, scale: 1.05, blur: 0 });
      setDepartedIds((prev) => [...prev, 'bianca']);
      setActiveBubble({ id: 'b1', speaker: 'Bianca (升職壽星🎂)', line: '我去補個妝先～💅', top: '16%' });
      playChairLeave(0);
    }, 1050);

    // 1.70s: Camera pans subtly left -> Hayden stands with phone to ear & exits
    schedule(() => {
      setCamPose({ x: 14, y: 0, scale: 1.05, blur: 0 });
      setDepartedIds((prev) => [...prev, 'hayden']);
      setActiveBubble({ id: 'b2', speaker: 'Hayden (金融Bro🥩)', line: '喂老細搵我聽個 call！📱', top: '16%' });
      playChairLeave(1);
    }, 1700);

    // 2.35s: Camera pans slightly right -> Jayden & Yoyo leave together
    schedule(() => {
      setCamPose({ x: -10, y: 0, scale: 1.04, blur: 0 });
      setDepartedIds((prev) => [...prev, 'jayden', 'yoyo']);
      setActiveBubble({ id: 'b3', speaker: 'Jayden & Yoyo', line: '落去攞車先！🚗', top: '16%' });
      playChairLeave(2);
    }, 2350);

    // 2.95s: Camera centers -> Ceci & Queena leave together
    schedule(() => {
      setCamPose({ x: 0, y: 0, scale: 1.03, blur: 0 });
      setDepartedIds((prev) => [...prev, 'ceci', 'queena']);
      setActiveBubble({ id: 'b4', speaker: 'Ceci & Queena', line: '影埋張 OOTD！📸', top: '16%' });
      playChairLeave(3);
    }, 2950);

    // 3.30s: Foreground left Bosco slams face-down onto marble table!
    schedule(() => {
      setBoscoCollapsed(true);
      setMicroShake(true);
      playTableThud();
      vibrate(70);
      schedule(() => setMicroShake(false), 320);
    }, 3300);

    // 3.85s: Clear leaving bubbles -> desolate freeze on 6 empty chairs + Bosco + steaming pot + $8,000 bill
    schedule(() => {
      setActiveBubble(null);
      setCaptionVisible(true);
    }, 3850);

    // 5.15s: Smoothly transition into Shot 2 (Tilt UP to waiter holding POS)
    schedule(() => {
      setShot('shot2_waiter');
    }, 5150);

    return () => clearTimers();
  }, [shot, schedule, clearTimers]);

  // ==================== SHOT 2: CAMERA TILTS UP TO TUXEDO WAITER HOLDING POS ====================
  useEffect(() => {
    if (shot !== 'shot2_waiter') return undefined;
    setCamPose({ x: 0, y: 88, scale: 1.08, blur: 4.5 });
    schedule(() => {
      setShot('shot3_tap_card');
    }, 900);
    return undefined;
  }, [shot, schedule]);

  // ==================== SHOT 4: PICK UP BUZZING IPHONE -> FULLSCREEN LOCKSCREEN -> WHATSAPP ====================
  useEffect(() => {
    if (shot !== 'shot4_pickup') return undefined;
    setCamPose({ x: 0, y: -24, scale: 1.05, blur: 5 });

    schedule(() => {
      setFaceUnlocked(true);
      playFaceIdUnlock();
      vibrate(25);
    }, 1050);

    schedule(() => {
      setLockSliding(true);
    }, 1480);

    schedule(() => {
      setShot('first_message');
    }, 2050);

    return undefined;
  }, [shot, schedule]);

  const handleSkip = () => {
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

  // ==================== SHOT 3: FIRST-PERSON RIGHT HAND TAP / DRAG CARD ====================
  const triggerCardTap = useCallback(() => {
    if (shot !== 'shot3_tap_card' || approved) return;
    unlockAudio();
    setApproved(true);
    setIsDragging(false);
    setDragY(-165); // hand + card reach up right onto the POS NFC zone!
    setNfcRipple(true);
    playPosBeep();
    vibrate([45, 25, 70]);

    schedule(() => {
      setReceiptPrinted(true);
      playReceiptPrint();
    }, 220);

    // Tilt camera back DOWN to tabletop where iPhone lights up & buzzes!
    schedule(() => {
      setShot('shot3_phone_buzz');
      setCamPose({ x: -18, y: -42, scale: 1.06, blur: 0 });
      setPhoneLit(true);
      setPhoneBuzzing(true);
      playPhoneBuzz();
      playHeartacheThud();
      vibrate([80, 40, 110]);
    }, 1250);

    // Lift glowing iPhone from bottom-right corner straight to player's eyes
    schedule(() => {
      setPhoneBuzzing(false);
      setShot('shot4_pickup');
    }, 2500);
  }, [shot, approved, schedule]);

  const handlePointerDown = (e) => {
    if (shot !== 'shot3_tap_card' || approved) return;
    dragStartYRef.current = e.clientY;
    draggedEnoughRef.current = false;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || shot !== 'shot3_tap_card' || approved) return;
    const dy = Math.min(20, Math.max(-190, e.clientY - dragStartYRef.current));
    setDragY(dy);
    if (dy <= -65) {
      draggedEnoughRef.current = true;
      triggerCardTap();
    }
  };

  const handlePointerUp = () => {
    if (shot !== 'shot3_tap_card' || approved) return;
    setIsDragging(false);
    if (dragY <= -45) {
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

  // ==================== STAGE 5: WHATSAPP FIRST MESSAGE ====================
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

  const topControls = (
    <div className="safe-pt absolute top-2 right-3 z-[96] flex items-center gap-1.5">
      <button
        id="intro-mute-btn"
        type="button"
        onClick={onToggleMute}
        className="w-7 h-7 rounded-full bg-black/50 backdrop-blur-md border border-white/15 flex items-center justify-center text-slate-200 active:scale-95 transition cursor-pointer"
        aria-label={muted ? '開啟音效' : '靜音'}
      >
        {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-300" />}
      </button>
      <button
        id="btn-intro-skip"
        type="button"
        onClick={handleSkip}
        className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/25 text-[11px] font-bold text-white/90 hover:text-white active:scale-95 transition cursor-pointer"
      >
        跳過 &gt;&gt;
      </button>
    </div>
  );

  // ==================== RENDER WHATSAPP FULLSCREEN (REVEALED UNDER SLIDING LOCKSCREEN) ====================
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

        {/* Normal WhatsApp Group Header (NO Game HUD yet!) */}
        <div className="shrink-0 bg-[#1f2c34] border-b border-white/10 px-3 py-2 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-amber-500 flex items-center justify-center shrink-0 text-sm">
            🥂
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

        {/* Message Area */}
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
                <CharacterAvatar charId={msg.sender} size={30} yoyoRevealed className="mt-0.5" />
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

        {/* Sliding Lock Screen exiting upward directly off top of WhatsApp */}
        {shot === 'shot4_pickup' && lockSliding && (
          <div
            className="anim-lockscreen-up absolute inset-0 z-[89] flex flex-col justify-between px-5 py-8 text-white pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, #0c1428 0%, #060a14 55%, #03050a 100%)',
            }}
          >
            <div className="flex flex-col items-center pt-1">
              <div className="px-4 py-1.5 rounded-full bg-black border border-white/15 flex items-center gap-2 shadow-xl mb-6">
                <LockOpen className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-[10px] font-bold text-slate-300">Face ID 已解鎖</span>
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

  // ==================== RENDER 2.5D FIRST-PERSON POV VIP ROOM (SHOTS 1-4) ====================
  const showWaiterPos = shot === 'shot2_waiter' || shot === 'shot3_tap_card';
  const showCardHand = shot === 'shot3_tap_card';

  return (
    <div
      className={`flex-1 relative overflow-hidden bg-[#0c0708] text-white ${
        microShake ? 'anim-shake-light' : ''
      }`}
    >
      {topControls}

      {/* Top location/time film label */}
      <div className="safe-pt absolute top-2.5 left-3 z-[85] pr-28 pointer-events-none">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md border border-amber-400/30 text-[10.5px] font-bold text-amber-200">
          <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
          <span>
            {shot === 'shot1_table'
              ? '23:15 • 滾得奢 VIP 房'
              : showWaiterPos
                ? '23:18 • 侍應遞過 POS 機'
                : '23:30 • 銀行簽賬通知'}
          </span>
        </div>
      </div>

      {/* Continuous First-Person Camera Breathing + Pan/Tilt + Depth-of-Field Blur Layer */}
      <div className="absolute inset-0 anim-pov-breathe">
        <div
          className="absolute inset-0 transition-all duration-[820ms] ease-out origin-center"
          style={{
            transform: `translate3d(${camPose.x}px, ${camPose.y}px, 0) scale(${camPose.scale})`,
            filter: camPose.blur > 0 ? `blur(${camPose.blur}px) brightness(0.62)` : 'none',
          }}
        >
          <VipRoomBackdrop />
          <SeatedCharactersLayer departedIds={departedIds} activeBubble={activeBubble} />
          <ForegroundTabletopLayer
            billPlaced={billPlaced}
            waiterHandActive={waiterHandActive}
            boscoCollapsed={boscoCollapsed}
            phoneLit={phoneLit}
            phoneBuzzing={phoneBuzzing}
            hideTablePhone={shot === 'shot4_pickup'}
          />
        </div>
      </div>

      {/* Warm cinema vignette framing player's eyes */}
      <div
        className="pointer-events-none absolute inset-0 z-[25]"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, transparent 42%, rgba(0,0,0,0.48) 100%)',
        }}
      />

      {/* Shot 1 desolate caption + optional gallery shortcut */}
      {shot === 'shot1_table' && captionVisible && (
        <div className="absolute bottom-5 left-4 right-4 z-[60] flex flex-col items-center gap-2 pointer-events-auto">
          <div className="anim-msg-pop px-4 py-2 rounded-2xl bg-black/72 backdrop-blur-md border border-amber-200/25 text-center shadow-xl">
            <p className="text-[13px] font-bold text-amber-100 leading-relaxed">
              ……成間房靜晒，得返你一個坐定定。
            </p>
          </div>
          {unlockedCount > 0 && (
            <button
              id="btn-open-gallery"
              type="button"
              onClick={onOpenGallery}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 border border-white/15 text-[10.5px] font-semibold text-amber-200 cursor-pointer active:scale-95"
            >
              <Trophy className="w-3 h-3 text-amber-400" />
              <span>已收集結局：{unlockedCount} / 6</span>
            </button>
          )}
        </div>
      )}

      {/* Shot 2 & 3: Low-angle Tuxedo Waiter + 3D Wireless POS Terminal */}
      {showWaiterPos && (
        <WaiterPosOverlay
          approved={approved}
          receiptPrinted={receiptPrinted}
          nfcRipple={nfcRipple}
        />
      )}

      {/* Shot 3: First-Person Right Hand holding 3D Black Card (NO orange button!) */}
      {showCardHand && (
        <FirstPersonCardHand
          dragY={dragY}
          isDragging={isDragging}
          approved={approved}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onTapCard={handleCardClick}
        />
      )}

      {/* Shot 3b: Floating bank SMS toast when tilting down to buzzing phone */}
      {shot === 'shot3_phone_buzz' && (
        <div className="anim-toast-drop absolute top-14 left-3 right-3 z-[80] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#111827]/95 backdrop-blur-xl border border-red-400/50 shadow-2xl">
          <div className="w-9 h-9 rounded-xl bg-red-600 flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5 text-white" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[10.5px] font-black text-red-300">銀行通知 · SMS</div>
            <div className="text-[11.5px] font-semibold text-white leading-snug">
              已簽賬 HKD 8,000.00（滾得奢火鍋）
            </div>
          </div>
        </div>
      )}

      {/* Shot 4: First-Person Hands lifting tabletop iPhone straight to eye-level filling screen */}
      {shot === 'shot4_pickup' && (
        <>
          <div className={`absolute inset-0 z-[87] ${lockSliding ? 'anim-lockscreen-up' : ''}`}>
            <div
              className="anim-pov-pickup w-full h-full flex flex-col justify-between px-5 py-8 text-white rounded-[36px] border-[4px] border-[#333944] shadow-[0_30px_70px_rgba(0,0,0,0.95)]"
              style={{
                background: 'linear-gradient(180deg, #0c1428 0%, #060a14 55%, #03050a 100%)',
              }}
            >
              <div className="flex flex-col items-center pt-1">
                <div className="px-4 py-1.5 rounded-full bg-black border border-white/15 flex items-center gap-2 shadow-xl mb-6">
                  {faceUnlocked ? (
                    <LockOpen className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Lock className="w-3.5 h-3.5 text-slate-300 animate-pulse" />
                  )}
                  <span className="text-[10px] font-bold text-slate-300">
                    {faceUnlocked ? 'Face ID 已解鎖' : 'Face ID…'}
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
          </div>

          {!lockSliding && <FirstPersonPickupHands />}
        </>
      )}
    </div>
  );
}
