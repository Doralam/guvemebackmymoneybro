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
  playFaceIdUnlock,
  playHeartacheThud,
  playMessageSent,
  playPosBeep,
  playReceiptPrint,
  playSwooshPop,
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

const FLEE_ACTORS = [
  {
    id: 'bianca',
    chars: ['bianca'],
    label: 'Bianca (升職壽星🎂)',
    line: '哎呀我去補個妝先～💅',
    anim: 'anim-flee-right',
    posClass: 'top-[22%] right-3',
    delayMs: 650,
  },
  {
    id: 'hayden',
    chars: ['hayden'],
    label: 'Hayden (金融Bro🥩)',
    line: '喂老細搵我聽個電話！📱',
    anim: 'anim-flee-left',
    posClass: 'top-[36%] left-3',
    delayMs: 980,
  },
  {
    id: 'bosco',
    chars: ['bosco'],
    label: 'Bosco (扮醉大爺🍺)',
    line: 'Zzz... 🍺',
    anim: 'anim-flee-fall90',
    posClass: 'top-[54%] right-4',
    delayMs: 1320,
  },
  {
    id: 'couple',
    chars: ['jayden', 'yoyo'],
    label: 'Jayden & Yoyo',
    line: '我哋落去攞車先！🚗',
    anim: 'anim-flee-down',
    posClass: 'bottom-[21%] left-4',
    delayMs: 1640,
  },
  {
    id: 'girls',
    chars: ['ceci', 'queena'],
    label: 'Ceci & Queena',
    line: '去廁所影埋張 OOTD！📸',
    anim: 'anim-flee-up',
    posClass: 'top-[15%] left-4',
    delayMs: 1960,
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
  // 'vip_flee' | 'pos_tap' | 'phone_lift' | 'first_message'
  const [stage, setStage] = useState('vip_flee');

  // Stage 1 state
  const [billVisible, setBillVisible] = useState(false);
  const [visibleActors, setVisibleActors] = useState([]);
  const [narratorVisible, setNarratorVisible] = useState(false);

  // Stage 2 state
  const [posState, setPosState] = useState('waiting'); // 'waiting' | 'approved'
  const [receiptPrinted, setReceiptPrinted] = useState(false);
  const [bankSmsVisible, setBankSmsVisible] = useState(false);
  const [cardDragY, setCardDragY] = useState(0);
  const [isDraggingCard, setIsDraggingCard] = useState(false);
  const dragStartYRef = useRef(0);

  // Stage 3 state
  const [faceUnlocked, setFaceUnlocked] = useState(false);
  const [lockSliding, setLockSliding] = useState(false);

  // Stage 4 state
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

  // Stage 1 timeline: VIP room everyone flees (~3.6s)
  useEffect(() => {
    if (stage !== 'vip_flee') return undefined;
    schedule(() => setBillVisible(true), 120);

    FLEE_ACTORS.forEach((actor, idx) => {
      schedule(() => {
        setVisibleActors((prev) => (prev.includes(actor.id) ? prev : [...prev, actor.id]));
        playSwooshPop(idx);
      }, actor.delayMs);
    });

    schedule(() => setNarratorVisible(true), 2450);
    schedule(() => {
      setStage('pos_tap');
    }, 3950);

    return () => clearTimers();
  }, [stage, schedule, clearTimers]);

  // Stage 3 timeline: 3D phone lift + brief lock screen + Face ID unlock (~1.8s)
  useEffect(() => {
    if (stage !== 'phone_lift') return undefined;
    schedule(() => {
      setFaceUnlocked(true);
      playFaceIdUnlock();
      vibrate(25);
    }, 680);

    schedule(() => {
      setLockSliding(true);
    }, 1050);

    schedule(() => {
      setStage('first_message');
    }, 1680);

    return () => clearTimers();
  }, [stage, schedule, clearTimers]);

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

  const triggerPosPayment = useCallback(() => {
    if (posState !== 'waiting') return;
    unlockAudio();
    setPosState('approved');
    setIsDraggingCard(false);
    setCardDragY(-108);
    playPosBeep();
    vibrate([45, 25, 65]);

    schedule(() => {
      setReceiptPrinted(true);
      playReceiptPrint();
    }, 220);

    schedule(() => {
      setBankSmsVisible(true);
      playHeartacheThud();
      vibrate(120);
    }, 760);

    schedule(() => {
      setStage('phone_lift');
    }, 2350);
  }, [posState, schedule]);

  // Pointer drag support for the metallic credit card in Stage 2
  const handleCardPointerDown = (e) => {
    if (posState !== 'waiting') return;
    dragStartYRef.current = e.clientY;
    setIsDraggingCard(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleCardPointerMove = (e) => {
    if (!isDraggingCard || posState !== 'waiting') return;
    const dy = Math.min(18, Math.max(-135, e.clientY - dragStartYRef.current));
    setCardDragY(dy);
    if (dy <= -68) {
      triggerPosPayment();
    }
  };

  const handleCardPointerUp = () => {
    if (posState !== 'waiting') return;
    setIsDraggingCard(false);
    if (cardDragY <= -52) {
      triggerPosPayment();
    } else {
      setCardDragY(0);
    }
  };

  // Stage 4: Send first message and trigger turning point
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
    <div className="safe-pt absolute top-2 right-3 z-[95] flex items-center gap-1.5">
      <button
        id="intro-mute-btn"
        type="button"
        onClick={onToggleMute}
        className="w-7 h-7 rounded-full bg-black/45 backdrop-blur-md border border-white/15 flex items-center justify-center text-slate-200 active:scale-95 transition cursor-pointer"
        aria-label={muted ? '開啟音效' : '靜音'}
      >
        {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-300" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-300" />}
      </button>
      <button
        id="btn-intro-skip"
        type="button"
        onClick={handleSkip}
        className="px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-[11px] font-bold text-white/85 hover:text-white active:scale-95 transition cursor-pointer"
      >
        跳過 &gt;&gt;
      </button>
    </div>
  );

  // ==================== STAGE 1: VIP ROOM FLEE ====================
  if (stage === 'vip_flee') {
    return (
      <div
        className="flex-1 flex flex-col justify-between relative overflow-hidden text-white px-5 py-7"
        style={{
          background:
            'radial-gradient(circle at 50% 24%, rgba(180,83,9,0.38) 0%, rgba(69,10,10,0.42) 45%, #120908 100%)',
        }}
      >
        {topControls}

        {/* Top ambient bar */}
        <div className="safe-pt pt-1 z-10 pr-28">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 border border-amber-400/30 text-[11px] font-bold text-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
            <span>23:15 • 銅鑼灣「滾得奢」VIP 房</span>
          </div>
        </div>

        {/* Floating fleeing friends */}
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
          {FLEE_ACTORS.map((actor) => {
            if (!visibleActors.includes(actor.id)) return null;
            return (
              <div
                key={actor.id}
                className={`absolute ${actor.posClass} ${actor.anim} flex items-center gap-2 max-w-[240px] rounded-2xl bg-[#1d1412]/92 border border-amber-200/25 px-3 py-2 shadow-[0_12px_28px_rgba(0,0,0,0.6)] backdrop-blur-sm`}
              >
                <div className="flex -space-x-2 shrink-0">
                  {actor.chars.map((cid) => (
                    <CharacterAvatar key={cid} charId={cid} size={28} yoyoRevealed />
                  ))}
                </div>
                <div className="min-w-0">
                  <div className="text-[9.5px] font-extrabold text-amber-300 truncate">{actor.label}</div>
                  <div className="text-[11.5px] font-bold text-white leading-tight">{actor.line}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Center thermal bill card */}
        <div className="my-auto flex flex-col items-center justify-center relative z-20">
          {billVisible && (
            <div className="anim-bill-drop w-[248px] thermal-paper rounded-xl px-5 py-4 shadow-[0_24px_60px_rgba(0,0,0,0.75)] border border-stone-300 text-center">
              <div className="text-[11px] font-black tracking-widest text-stone-500">
                滾得奢 PRIVATE HOTPOT
              </div>
              <div className="text-[10px] font-mono-num text-stone-500 mt-0.5 mb-2.5">
                TABLE VIP-08 · 8 PAX · 23:15
              </div>
              <div className="border-t border-b border-dashed border-stone-400 py-2.5 space-y-1 text-[11px] text-stone-700 font-mono-num">
                <div className="flex justify-between">
                  <span>菜式酒水 (加一)</span>
                  <span>$7,370.00</span>
                </div>
                <div className="flex justify-between">
                  <span>開瓶・切餅・打包</span>
                  <span>$630.00</span>
                </div>
              </div>
              <div className="mt-3 text-[10px] font-bold text-stone-500 uppercase tracking-widest">
                Amount Due
              </div>
              <div className="font-mono-num text-[24px] font-black text-red-600 tracking-tight mt-0.5">
                TOTAL: HK$ 8,000.00
              </div>
            </div>
          )}
        </div>

        {/* Bottom dry narrator subtitle + optional gallery link */}
        <div className="z-20 space-y-3 text-center pb-2">
          <p
            className={`text-[13.5px] font-bold text-amber-100 leading-relaxed transition-opacity duration-500 ${
              narratorVisible ? 'opacity-100' : 'opacity-0'
            }`}
          >
            ……成間房突然靜晒，得返侍應對住你笑。
          </p>
          {unlockedCount > 0 && (
            <button
              id="btn-open-gallery"
              type="button"
              onClick={onOpenGallery}
              className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-black/45 border border-white/15 text-[11px] font-semibold text-amber-200 cursor-pointer active:scale-95"
            >
              <Trophy className="w-3 h-3 text-amber-400" />
              <span>已收集結局：{unlockedCount} / 6</span>
            </button>
          )}
        </div>
      </div>
    );
  }

  // ==================== STAGE 2: INTERACTIVE POS TAP $8,000 ====================
  if (stage === 'pos_tap') {
    const approved = posState === 'approved';
    return (
      <div
        className="flex-1 flex flex-col justify-between items-center relative overflow-hidden text-white px-5 py-7"
        style={{
          background:
            'radial-gradient(circle at 50% 35%, rgba(6,78,59,0.28) 0%, #110c0b 55%, #070609 100%)',
        }}
      >
        {topControls}

        {/* iOS Bank SMS notification banner 0.5s after printing */}
        {bankSmsVisible && (
          <div
            id="intro-bank-sms"
            className="anim-toast-drop absolute top-12 left-3 right-3 z-[80] flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-[#1e293b]/95 backdrop-blur-xl border border-red-400/35 shadow-[0_14px_34px_rgba(0,0,0,0.75)]"
          >
            <div className="w-9 h-9 rounded-xl bg-red-600/90 flex items-center justify-center shrink-0">
              <CreditCard className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between text-[10.5px]">
                <span className="font-black text-red-300">銀行通知 · SMS</span>
                <span className="text-slate-400">而家</span>
              </div>
              <p className="text-[11.5px] font-semibold text-white leading-snug mt-0.5">
                【銀行通知】閣下尾數 8821 信用卡已簽賬 HKD 8,000.00（滾得奢火鍋）
              </p>
            </div>
          </div>
        )}

        <div className="safe-pt pt-2 text-center z-10 w-full pr-24 text-left">
          <div className="text-[11px] font-bold text-amber-300/90 tracking-wider">
            23:18 • 滾得奢 VIP 房門口
          </div>
          <h2 className="text-[17px] font-black text-white mt-0.5">
            侍應微笑遞過無線拍卡機…
          </h2>
        </div>

        {/* Center Wireless POS Terminal */}
        <div className="relative flex flex-col items-center my-auto z-20">
          {/* Printed Receipt Emerging from POS Top Slot */}
          <div className="w-[152px] h-[74px] overflow-hidden flex items-end justify-center -mb-2 relative z-0">
            {receiptPrinted && (
              <div className="anim-receipt-extrude w-[144px] thermal-paper rounded-t-md px-3 py-2 border border-stone-300 shadow-md text-center">
                <div className="text-[9px] font-black text-stone-700 tracking-wide">滾得奢 HOTPOT</div>
                <div className="font-mono-num text-[12px] font-black text-stone-900 mt-0.5">$8,000.00</div>
                <div className="text-[8px] font-mono-num text-emerald-700 font-bold">APPROVED · *8821</div>
              </div>
            )}
          </div>

          {/* POS Terminal Body */}
          <div className="relative z-10 w-[212px] rounded-[28px] bg-gradient-to-b from-[#2b303a] via-[#1c2028] to-[#11141a] border border-white/15 p-3.5 shadow-[0_24px_55px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.16)]">
            {/* Printer slot lip */}
            <div className="w-32 h-1.5 mx-auto rounded-full bg-black/80 border border-white/10 mb-2.5" />

            {/* NFC contact wave header */}
            <div className="flex items-center justify-center gap-1.5 text-[10px] font-bold tracking-widest uppercase mb-2">
              <Wifi
                className={`w-3.5 h-3.5 rotate-90 transition-colors ${
                  approved ? 'text-emerald-300' : 'text-emerald-400 animate-pulse'
                }`}
              />
              <span className={approved ? 'text-emerald-300' : 'text-slate-400'}>
                {approved ? 'CARD READ OK' : 'NFC CONTACTLESS'}
              </span>
            </div>

            {/* LCD Screen */}
            <div
              className={`rounded-xl border px-3 py-4 text-center font-mono-num transition-all duration-200 ${
                approved
                  ? 'bg-[#059669] border-emerald-200 text-white shadow-[0_0_24px_rgba(16,185,129,0.7)]'
                  : 'bg-[#0c261d] border-emerald-500/40 text-emerald-300 shadow-inner'
              }`}
            >
              {approved ? (
                <>
                  <div className="text-[16px] font-black tracking-wide">✅ APPROVED</div>
                  <div className="text-[11px] font-bold opacity-90 mt-1">HKD 8,000.00</div>
                </>
              ) : (
                <>
                  <div className="text-[19px] font-black tracking-tight">HKD 8,000.00</div>
                  <div className="text-[10.5px] font-bold tracking-[0.2em] mt-1 animate-pulse">
                    TAP CARD
                  </div>
                </>
              )}
            </div>

            {/* Decorative keypad dots */}
            <div className="grid grid-cols-3 gap-1.5 mt-3 px-2">
              {Array.from({ length: 9 }).map((_, idx) => (
                <div key={idx} className="h-3 rounded bg-[#0c0e13] border border-white/5" />
              ))}
            </div>
          </div>

          {/* Floating Black Metal Credit Card (tap or drag upward) */}
          <div
            onPointerDown={handleCardPointerDown}
            onPointerMove={handleCardPointerMove}
            onPointerUp={handleCardPointerUp}
            onPointerCancel={handleCardPointerUp}
            style={{
              touchAction: 'none',
              transform: `translateY(${cardDragY}px) ${approved ? 'scale(0.92)' : 'scale(1)'}`,
              transition: isDraggingCard ? 'none' : 'transform 0.32s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className="relative z-30 -mt-3 w-[238px] h-[142px] rounded-2xl bg-gradient-to-br from-[#27272a] via-[#111113] to-[#050507] border border-amber-200/35 p-4 shadow-[0_18px_40px_rgba(0,0,0,0.85)] cursor-grab active:cursor-grabbing flex flex-col justify-between"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600 opacity-90" />
              <Wifi className="w-4 h-4 text-amber-200/80 rotate-90" />
            </div>
            <div>
              <div className="font-mono-num text-[13px] tracking-[0.2em] text-slate-200/90 font-semibold">
                •••• •••• •••• 8821
              </div>
              <div className="flex items-center justify-between mt-1.5 text-[9.5px] tracking-widest text-amber-200/70 font-bold uppercase">
                <span>HUMAN ATM PLATINUM</span>
                <span>WORLD</span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom 3D tactile CTA */}
        <div className="safe-pb w-full z-20 space-y-2 pb-1">
          <button
            id="btn-pos-tap"
            type="button"
            disabled={approved}
            onClick={triggerPosPayment}
            className={`w-full py-3.5 px-4 rounded-2xl font-black text-[15px] tracking-wide border transition cursor-pointer ${
              approved
                ? 'bg-emerald-700/70 border-emerald-400/50 text-emerald-100'
                : 'bg-gradient-to-r from-amber-500 via-orange-500 to-red-500 border-yellow-200/70 text-[#1b0c03] shadow-[0_8px_0_#7c2d12,0_16px_30px_rgba(234,88,12,0.4)] active:translate-y-1 active:shadow-[0_4px_0_#7c2d12] anim-handle-glow'
            }`}
          >
            {approved ? '✅ 已拍卡！肉赤列印收據中…' : '💳 含淚拍卡找數 $8,000'}
          </button>
          {!approved && (
            <p className="text-center text-[10.5px] text-slate-400">
              輕撳上面按鈕，或向上拖張黑卡埋去 POS 機
            </p>
          )}
        </div>
      </div>
    );
  }

  // ==================== STAGE 3 & STAGE 4: PHONE LIFT -> LOCK SCREEN -> WHATSAPP ====================
  return (
    <div
      className={`flex-1 flex flex-col relative overflow-hidden bg-[#0b141a] ${
        stage === 'phone_lift' ? 'anim-phone-lift' : ''
      }`}
    >
      {topControls}

      {/* Calm WhatsApp Group View (Stage 4 underneath, NO Game HUD bars!) */}
      <div className="flex-1 min-h-0 flex flex-col bg-[#0b141a]">
        {/* Normal iOS Status Bar (23:30 / 22%) */}
        <div className="safe-pt shrink-0 bg-[#1f2c34] px-4 h-7 flex items-center justify-between text-[11px] font-semibold text-slate-200">
          <span className="font-mono-num">23:30</span>
          <div className="flex items-center gap-2 pr-24">
            <Wifi className="w-3.5 h-3.5" />
            <span className="font-mono-num text-[10.5px]">22%</span>
          </div>
        </div>

        {/* Normal WhatsApp Chat Header */}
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

        {/* Chat message area */}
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

          {/* Player's sent first message bubble */}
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

        {/* Bottom Pre-loaded Composer with 2 3D Opening Choice Cards */}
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
      </div>

      {/* Stage 3 Lock Screen Overlay gliding up after Face ID unlock */}
      {stage === 'phone_lift' && (
        <div
          className={`absolute inset-0 z-[86] flex flex-col justify-between px-5 py-8 text-white ${
            lockSliding ? 'anim-lockscreen-up' : ''
          }`}
          style={{
            background: 'linear-gradient(180deg, #0b1224 0%, #060a14 55%, #03050a 100%)',
          }}
        >
          {/* Dynamic Island Face ID */}
          <div className="flex flex-col items-center pt-1">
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

            <div className="text-[11px] font-semibold text-slate-300/80 tracking-wide">
              12 月 31 日 星期四 · 22% ⚡
            </div>
            <div className="font-mono-num text-[68px] leading-none font-bold tracking-tight text-white mt-1">
              23:30
            </div>
          </div>

          {/* Hanging lock screen bank notification */}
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
                  閣下尾數 8821 信用卡已簽賬 HKD 8,000.00（滾得奢火鍋）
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
                <div className="text-[10.5px] text-slate-400">點解冇人提埋單嘅事…</div>
              </div>
            </div>
          </div>

          <div className="text-center">
            <div className="w-28 h-1 rounded-full bg-white/45 mx-auto" />
          </div>
        </div>
      )}
    </div>
  );
}
