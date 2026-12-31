import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FastForward, Pause, Play, Plane } from 'lucide-react';
import {
  playCharTypingTick,
  playGlassCrack,
  playHeartacheThud,
  playHeartbeatBeat,
  playPayMeCoin,
  playPlaneTakeoff,
  playStampSlam,
  playUiTap,
  playWhatsAppDing,
  vibrate,
} from '../utils/audio';

const ACT_DURATION_MS = 3400; // ~10s across 3 core story acts; final slide holds until tapped

const EXODUS_LIST = [
  'Ceci 已離開群組',
  'Hayden 已離開群組',
  'Bianca 已離開群組',
  'Queena 已離開群組',
];

const TOKYO_SPAM = [
  '@你：人緣王幫手墊住 $38,400 訂機票啦 🥰',
  '@你：酒店我要海景雙人房，記得碌你張卡儲 miles ✨',
  '@你：東京 5 日 4 夜自由行 (8) — 順手幫買 Disney 飛！',
  '@你：唔覆機係咪即係 ok 咗喇？😘',
];

const SUCKER_POPUPS = [
  { icon: '💌', title: 'Bianca', text: '多謝大佬下次再搵你 ❤️' },
  { icon: '🏦', title: '即時批核廣告', text: '低息貸款即批 $50,000・免入息證明' },
];

function shouldTickForChar(ch) {
  if (!ch) return false;
  return !/[\s…～！、，。·•?!.,\-\u200d\ufe0f]/u.test(ch) && !/\p{Extended_Pictographic}/u.test(ch);
}

function getCameraTransform(endingId, actIdx, isEpilogue) {
  if (isEpilogue) return 'scale(1.08) translate3d(0%, 0%, 0)';
  if (endingId === 'revenge_god') {
    if (actIdx === 0) return 'scale(1.14) translate3d(-4%, -1%, 0)';
    if (actIdx === 1) return 'scale(1.34) translate3d(3%, -3%, 0)';
    return 'scale(1.18) translate3d(0%, 2%, 0)';
  }
  if (endingId === 'threads_nuke') {
    if (actIdx === 0) return 'scale(1.18) translate3d(-2%, -2%, 0)';
    if (actIdx === 1) return 'scale(1.29) translate3d(4%, -2%, 0)';
    return 'scale(1.06) translate3d(0%, 0%, 0)';
  }
  if (endingId === 'cwb_sucker') {
    if (actIdx === 0) return 'scale(1.14) translate3d(-2%, 0%, 0)';
    if (actIdx === 1) return 'scale(1.22) translate3d(0%, 4%, 0)';
    return 'scale(1.16) translate3d(0%, 7%, 0)';
  }
  if (actIdx === 0) return 'scale(1.14) translate3d(-4%, -1%, 0)';
  if (actIdx === 1) return 'scale(1.29) translate3d(4%, -2%, 0)';
  return 'scale(1.18) translate3d(0%, 3%, 0)';
}

function ParticleCanvas({ mode }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !mode) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = null;
    let width = 1;
    let height = 1;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = parent.clientWidth || 390;
      height = parent.clientHeight || 720;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const isEmbers = mode === 'embers';
    const count = isEmbers ? 46 : 75;
    const particles = Array.from({ length: count }).map(() =>
      isEmbers
        ? {
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.8 + Math.random() * 3.4,
            vy: 42 + Math.random() * 88,
            vx: (Math.random() - 0.5) * 28,
            alpha: 0.45 + Math.random() * 0.55,
            hue: 16 + Math.random() * 34,
            phase: Math.random() * Math.PI * 2,
          }
        : {
            x: Math.random() * (width + 120),
            y: Math.random() * height,
            len: 14 + Math.random() * 24,
            vy: 380 + Math.random() * 260,
            vx: -72 - Math.random() * 44,
            alpha: 0.16 + Math.random() * 0.34,
          }
    );

    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      ctx.clearRect(0, 0, width, height);

      if (isEmbers) {
        for (const p of particles) {
          p.phase += dt * 4.5;
          p.y -= p.vy * dt;
          p.x += (p.vx + Math.sin(p.phase) * 18) * dt;
          if (p.y < -12) {
            p.y = height + 10;
            p.x = Math.random() * width;
          }
          if (p.x < -12) p.x = width + 10;
          if (p.x > width + 12) p.x = -10;

          const flicker = 0.65 + 0.35 * Math.sin(p.phase * 1.7);
          const grad = ctx.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, p.r * 2.2);
          grad.addColorStop(0, `hsla(${p.hue}, 100%, 72%, ${p.alpha * flicker})`);
          grad.addColorStop(1, `hsla(${p.hue}, 100%, 45%, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.lineCap = 'round';
        ctx.lineWidth = 1.25;
        for (const p of particles) {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          if (p.y > height + 30 || p.x < -60) {
            p.y = -24 - Math.random() * 80;
            p.x = Math.random() * (width + 160);
          }
          ctx.strokeStyle = `rgba(125, 211, 252, ${p.alpha})`;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x + p.vx * 0.045, p.y + p.vy * 0.045);
          ctx.stroke();
        }
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [mode]);

  if (!mode) return null;
  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 z-[22] w-full h-full"
      aria-hidden="true"
    />
  );
}

export default function EndingCinema({ ending, epilogues = [], onFinish }) {
  const timeline = useMemo(
    () => [
      ...ending.scenes,
      ...(epilogues.length > 0
        ? [
            {
              stage: '後續彩蛋 · 蝴蝶效應清算',
              theme: 'butterfly',
              headline: '你今鋪所作所為嘅連鎖反應',
              body: '你每一個選擇，都喺佢哋嘅人生留低咗一條毒刺。',
              badge: '真實因果',
              cards: epilogues.map((ep) => ({
                icon: ep.icon,
                title: ep.tag,
                sub: ep.text,
              })),
            },
          ]
        : []),
    ],
    [ending.scenes, epilogues]
  );

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [actProgress, setActProgress] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [shakeOn, setShakeOn] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [revealedBadges, setRevealedBadges] = useState(0);
  const [camReady, setCamReady] = useState(false);

  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const current = timeline[idx] || timeline[0];
  const isEpilogue = current.theme === 'butterfly';
  const isLastSlide = idx >= timeline.length - 1;

  // Preload artwork immediately
  useEffect(() => {
    if (!ending.artImage) return;
    const img = new window.Image();
    img.decoding = 'async';
    img.src = ending.artImage;
  }, [ending.artImage]);

  // Reset slide state on ending change
  useEffect(() => {
    setIdx(0);
    setPaused(false);
    setActProgress(0);
    setRevealedBadges(0);
    setCamReady(false);
    const id = setTimeout(() => setCamReady(true), 40);
    return () => clearTimeout(id);
  }, [ending.id]);

  // Typewriter subtitle driver
  useEffect(() => {
    const isSocialAct0 = ending.id === 'social_death' && idx === 0;
    const target = isSocialAct0 ? '「全世界靜咗 10 秒……」' : current.body || '';
    const stepMs = isSocialAct0 ? 64 : 32;
    const chars = Array.from(target);
    let i = 0;
    setTypedText('');
    if (chars.length === 0) return undefined;

    const iv = setInterval(() => {
      i += 1;
      const ch = chars[i - 1];
      setTypedText(chars.slice(0, i).join(''));
      if (i % 2 === 1 && shouldTickForChar(ch)) {
        playCharTypingTick('narrator', i - 1, chars.length, target);
      }
      if (i >= chars.length) {
        clearInterval(iv);
      }
    }, stepMs);

    return () => clearInterval(iv);
  }, [ending.id, idx, current.body]);

  // Auto-advance acts (~10s Motion Comic across Acts 0..2), HOLD on final slide
  useEffect(() => {
    setActProgress(0);
    if (paused || isLastSlide) {
      if (isLastSlide) setActProgress(1);
      return undefined;
    }

    const start = performance.now();
    let rafId = null;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / ACT_DURATION_MS);
      setActProgress(p);
      if (p >= 1) {
        setIdx((prev) => Math.min(timeline.length - 1, prev + 1));
        return;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [idx, paused, isLastSlide, timeline.length]);

  // Per-ending, per-act dramatic SFX + cascading visual FX timers (strictly local cleanup!)
  useEffect(() => {
    const ids = [];
    setRevealedBadges(0);
    setShakeOn(false);

    const pulseShake = (ms = 420) => {
      setShakeOn(true);
      ids.push(setTimeout(() => setShakeOn(false), ms));
    };

    if (ending.id === 'revenge_god') {
      if (idx === 0) {
        playPayMeCoin();
        vibrate([30, 25, 50]);
        ids.push(setTimeout(() => setRevealedBadges(1), 220));
      } else if (idx === 1) {
        playStampSlam();
        pulseShake(520);
        vibrate([80, 40, 120]);
        EXODUS_LIST.forEach((_, i) => {
          ids.push(setTimeout(() => setRevealedBadges(i + 1), 320 + i * 380));
        });
      } else {
        playWhatsAppDing();
      }
    } else if (ending.id === 'threads_nuke') {
      if (idx === 0) {
        playGlassCrack();
        pulseShake(600);
        setFlashKey((k) => k + 1);
        vibrate([100, 40, 140]);
        ids.push(setTimeout(() => setFlashKey((k) => k + 1), 360));
      } else if (idx === 1) {
        playWhatsAppDing();
      } else if (idx === 2) {
        playHeartacheThud();
        vibrate(110);
        ids.push(setTimeout(() => setRevealedBadges(1), 260));
      }
    } else if (ending.id === 'social_death') {
      if (idx === 0) {
        playHeartbeatBeat();
        vibrate(90);
      } else {
        playWhatsAppDing();
      }
    } else if (ending.id === 'central_tycoon') {
      if (idx === 0) {
        playPayMeCoin();
      } else if (idx === 1) {
        playWhatsAppDing();
      } else if (idx === 2) {
        playPlaneTakeoff();
        ids.push(setTimeout(() => playStampSlam(), 450));
      }
    } else if (ending.id === 'cwb_sucker') {
      if (idx === 0) {
        playHeartacheThud();
      } else if (idx === 1) {
        playWhatsAppDing();
      } else if (idx === 2) {
        playWhatsAppDing();
        ids.push(setTimeout(() => setRevealedBadges(1), 240));
        ids.push(setTimeout(() => setRevealedBadges(2), 820));
      }
    } else if (ending.id === 'fake_best_actor') {
      if (idx === 2) {
        pulseShake(480);
        TOKYO_SPAM.forEach((_, i) => {
          ids.push(
            setTimeout(() => {
              setRevealedBadges(i + 1);
              playWhatsAppDing();
              vibrate(30);
            }, 220 + i * 380)
          );
        });
      } else if (idx === 0) {
        playWhatsAppDing();
      }
    }

    return () => {
      ids.forEach((id) => clearTimeout(id));
    };
  }, [ending.id, idx]);

  const particleMode =
    ending.id === 'threads_nuke'
      ? 'embers'
      : ending.id === 'social_death' || ending.id === 'cwb_sucker'
        ? 'rain'
        : null;

  const isGoldGlow = ending.id === 'revenge_god';
  const isNukeCold = ending.id === 'threads_nuke' && idx === 2;
  const isSuckerBleak = ending.id === 'cwb_sucker';
  const isActorCold = ending.id === 'fake_best_actor' && idx === 2;
  const isActorWarm = ending.id === 'fake_best_actor' && idx < 2;
  const cameraTransform = camReady
    ? getCameraTransform(ending.id, idx, isEpilogue)
    : 'scale(1.15) translate3d(0%, 0%, 0)';

  const handleNext = (e) => {
    e?.stopPropagation?.();
    playUiTap();
    if (!isLastSlide) {
      setIdx((i) => i + 1);
    } else {
      onFinishRef.current();
    }
  };

  const handlePrev = (e) => {
    e?.stopPropagation?.();
    playUiTap();
    if (idx > 0) setIdx((i) => i - 1);
  };

  const handleTogglePause = (e) => {
    e?.stopPropagation?.();
    playUiTap();
    setPaused((p) => !p);
  };

  return (
    <div
      className={`flex-1 flex flex-col relative overflow-hidden bg-black text-white ${
        shakeOn ? 'anim-shake-hard' : ''
      }`}
    >
      {/* Blurred color-matched atmospheric backdrop */}
      <img
        src={ending.artImage}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-2xl brightness-[0.32] scale-125"
      />

      {/* Full-bleed Motion Comic Art Frame with Ken Burns + Pan + Ending Mood Filters */}
      <div
        className={`absolute inset-0 overflow-hidden z-[5] ${
          ending.id === 'social_death' ? 'anim-glitch-flicker' : ''
        }`}
      >
        <img
          src={ending.artImage}
          alt={ending.name}
          draggable={false}
          className={`w-full h-full object-cover transition-all duration-1000 ${
            isNukeCold
              ? 'saturate-[0.38] brightness-[0.65]'
              : isSuckerBleak
                ? 'saturate-[0.42] brightness-[0.72] hue-rotate-[-8deg]'
                : isActorCold
                  ? 'saturate-[0.52] brightness-[0.68] hue-rotate-[12deg]'
                  : isActorWarm
                    ? 'saturate-[1.12] brightness-[0.95] sepia-[0.14]'
                    : isEpilogue
                      ? 'brightness-[0.45] blur-[2px]'
                      : 'brightness-[0.94]'
          }`}
          style={{
            transform: cameraTransform,
            transition: 'transform 3200ms cubic-bezier(0.22, 1, 0.36, 1), filter 900ms ease',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Gold neon border shimmer for Ending ① */}
      {isGoldGlow && (
        <div
          className="pointer-events-none absolute inset-0 z-[15]"
          style={{
            boxShadow: 'inset 0 0 65px rgba(245, 158, 11, 0.48)',
          }}
        />
      )}

      {/* 60fps Canvas Particles (fire embers for ②, slanted rain for ③ & ⑤) */}
      <ParticleCanvas mode={particleMode} />

      {/* Coin / banknote rain for Ending ④ */}
      {ending.id === 'central_tycoon' && !isEpilogue && (
        <div className="pointer-events-none absolute inset-0 z-[21] overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="absolute text-lg"
              style={{
                left: `${(i * 19 + 4) % 94}%`,
                top: '-8%',
                animation: `coin-fall ${2.2 + (i % 4) * 0.4}s linear ${(i % 5) * 0.2}s infinite`,
              }}
            >
              {i % 2 === 0 ? '🪙' : '💵'}
            </span>
          ))}
        </div>
      )}

      {/* Diagonal sunlight Lens Flare sweep for Ending ④ */}
      {ending.id === 'central_tycoon' && (
        <div className="pointer-events-none absolute inset-0 z-[23] overflow-hidden">
          <div className="anim-lens-flare absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-amber-100/45 to-transparent" />
        </div>
      )}

      {/* Subtle comic flash burst frames for Ending ② */}
      {flashKey > 0 && ending.id === 'threads_nuke' && (
        <div
          key={flashKey}
          className="anim-camera-flash pointer-events-none absolute inset-0 z-[48] bg-white"
        />
      )}

      {/* Ending ⑥ slow dread fade-to-black curtain on Act 2 */}
      {isActorCold && (
        <div
          className="anim-fade-black pointer-events-none absolute inset-0 z-[24] bg-black"
          style={{ animationDelay: '1.15s', opacity: 0 }}
        />
      )}

      {/* Top Cinema Letterbox Bar + Progress Segments + Skip */}
      <div className="safe-pt relative z-[60] shrink-0 bg-black/92 border-b border-white/10 px-3.5 pt-2 pb-2 space-y-2">
        <div className="flex gap-1.5">
          {timeline.map((_, i) => (
            <div key={i} className="flex-1 h-1 rounded-full bg-white/20 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{
                  backgroundColor: ending.color,
                  width: i < idx ? '100%' : i === idx ? `${actProgress * 100}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <span
              className="px-2 py-0.5 rounded-full text-[10.5px] font-black border shrink-0"
              style={{
                color: ending.color,
                borderColor: `${ending.color}70`,
                backgroundColor: `${ending.color}20`,
              }}
            >
              結局 {ending.code}
            </span>
            <span className="text-[11px] font-bold text-slate-200 truncate">{current.stage}</span>
          </div>
          <button
            id="btn-skip-cinema"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFinishRef.current();
            }}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 border border-white/20 text-[10.5px] font-bold text-slate-100 cursor-pointer active:scale-95"
          >
            <span>跳過 &gt;&gt;</span>
            <FastForward className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Middle Interactive Stage with Ending-Specific FX Overlays */}
      <div
        onClick={handleNext}
        className="flex-1 min-h-0 relative z-[40] flex flex-col justify-between px-4 py-3 cursor-pointer"
      >
        {/* TOP OVERLAY SLOT */}
        <div className="space-y-2">
          {/* ① Act 0: PayMe +$7,000+ bright green toast */}
          {ending.id === 'revenge_god' && idx === 0 && revealedBadges >= 1 && (
            <div className="anim-msg-pop rounded-2xl bg-emerald-600/95 border border-emerald-200/80 px-3.5 py-2.5 shadow-[0_8px_28px_rgba(16,185,129,0.55)] flex items-center gap-2.5">
              <span className="text-xl">💰</span>
              <div>
                <div className="text-[11px] font-black text-emerald-100">PayMe 入數通知</div>
                <div className="font-mono-num text-[15px] font-black text-white">
                  PayMe 收到 $7,000+
                </div>
              </div>
            </div>
          )}

          {/* ① Act 1: Cascading leave-group notifications */}
          {ending.id === 'revenge_god' && idx === 1 && (
            <div className="space-y-1.5 max-w-[260px]">
              {EXODUS_LIST.slice(0, revealedBadges).map((line) => (
                <div
                  key={line}
                  className="anim-msg-pop px-3 py-1 rounded-lg bg-black/82 border border-amber-300/45 text-[11px] font-bold text-amber-100 shadow-lg"
                >
                  🚪 {line}
                </div>
              ))}
            </div>
          )}

          {/* ② Act 1: Viral Likes badge */}
          {ending.id === 'threads_nuke' && idx === 1 && (
            <div className="anim-msg-pop inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/90 border border-amber-200/70 text-[11.5px] font-black text-white shadow-xl">
              <span>🧵 Threads 爆紅 · 48.2K Likes</span>
            </div>
          )}

          {/* ② Act 2: Crimson overdue credit card banner */}
          {ending.id === 'threads_nuke' && idx === 2 && revealedBadges >= 1 && (
            <div className="anim-toast-drop rounded-2xl bg-red-950/95 border-2 border-red-400 px-3.5 py-2.5 shadow-[0_10px_30px_rgba(220,38,38,0.6)] flex items-center gap-2.5">
              <span className="text-xl">💳</span>
              <div>
                <div className="text-[10.5px] font-black text-red-300">銀行月結單最後通牒</div>
                <div className="text-[13px] font-black text-white">
                  尚欠卡數 $8,000.00（明日到期）
                </div>
              </div>
            </div>
          )}

          {/* ⑤ Act 2: Sucker popups */}
          {ending.id === 'cwb_sucker' && idx === 2 && (
            <div className="space-y-1.5">
              {SUCKER_POPUPS.slice(0, revealedBadges).map((pop) => (
                <div
                  key={pop.title}
                  className="anim-msg-pop rounded-xl bg-slate-900/92 border border-sky-300/35 px-3 py-2 flex items-center gap-2 shadow-xl"
                >
                  <span className="text-lg">{pop.icon}</span>
                  <div>
                    <div className="text-[10.5px] font-black text-sky-300">{pop.title}</div>
                    <div className="text-[11.5px] font-bold text-white">{pop.text}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ⑥ Act 2: 4 frantic @你 Tokyo $38,400 group notifications */}
          {ending.id === 'fake_best_actor' && idx === 2 && (
            <div className="space-y-1.5">
              {TOKYO_SPAM.slice(0, revealedBadges).map((msg, i) => (
                <div
                  key={i}
                  className="anim-toast-drop rounded-xl bg-indigo-950/95 border border-violet-300/65 px-3 py-1.5 text-[11px] font-black text-white shadow-xl"
                >
                  ✈️ {msg}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* CENTER STAMP / ICON SLOT */}
        <div className="my-auto flex flex-col items-center justify-center pointer-events-none">
          {/* ① Act 1: Giant red stamp */}
          {ending.id === 'revenge_god' && idx === 1 && (
            <div className="anim-stamp-slam px-5 py-2.5 rounded-xl border-[4px] border-red-400 bg-red-950/88 text-[26px] font-black tracking-wider text-red-200 shadow-[0_0_32px_rgba(239,68,68,0.8)]">
              群組已炸毀！
            </div>
          )}

          {/* ③ Act 0: Giant piercing double blue ticks ✓✓ */}
          {ending.id === 'social_death' && idx === 0 && (
            <div className="anim-bill-8k-pulse px-5 py-3 rounded-3xl bg-sky-950/75 border-2 border-sky-300/70 shadow-[0_0_40px_rgba(56,189,248,0.65)] text-center">
              <div className="text-[52px] font-black leading-none text-[#53BDEB] tracking-tighter">
                ✓✓
              </div>
              <div className="text-[11px] font-black text-sky-200 mt-1">已讀不回 · 死寂</div>
            </div>
          )}

          {/* ④ Act 2: Boarding pass badge + golden stamp */}
          {ending.id === 'central_tycoon' && idx === 2 && (
            <div className="flex flex-col items-center gap-2.5 w-full max-w-[290px]">
              <div className="anim-msg-pop w-full rounded-2xl bg-[#faf7f0]/95 text-stone-900 px-3.5 py-2.5 shadow-2xl border border-amber-300">
                <div className="flex items-center justify-between text-[10px] font-black text-stone-500">
                  <span>HKG</span>
                  <Plane className="w-4 h-4 text-emerald-700" />
                  <span>NRT · 11A</span>
                </div>
              </div>
              <div className="anim-stamp-slam px-5 py-2 rounded-xl border-[3px] border-amber-300 bg-gradient-to-br from-amber-900/92 via-yellow-800/92 to-amber-950/92 text-[22px] font-black text-amber-200 shadow-[0_0_32px_rgba(251,191,36,0.75)]">
                資本主義勝利
              </div>
            </div>
          )}

          {/* Epilogue Butterfly Effect Cards */}
          {isEpilogue && (
            <div className="w-full space-y-2 pointer-events-auto">
              {current.cards.map((c, ci) => (
                <div
                  key={ci}
                  className="anim-msg-pop rounded-2xl bg-black/78 backdrop-blur-md border border-amber-300/35 px-3.5 py-2.5 flex items-start gap-2.5 shadow-xl"
                >
                  <span className="text-lg shrink-0">{c.icon}</span>
                  <div className="min-w-0">
                    <div className="text-[11.5px] font-black text-amber-200">{c.title}</div>
                    <div className="text-[11.5px] text-slate-100 leading-snug mt-0.5">{c.sub}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* BOTTOM SUBTITLE BOX */}
        <div className="rounded-2xl bg-black/82 backdrop-blur-md border border-white/15 px-4 py-3 shadow-2xl">
          <div className="flex items-center justify-between gap-2 mb-0.5">
            <span className="text-[12px] font-black text-white truncate">{current.headline}</span>
            <span
              className="shrink-0 text-[9.5px] px-1.5 py-0.5 rounded font-black"
              style={{
                backgroundColor: `${ending.color}25`,
                color: ending.color,
              }}
            >
              {current.badge}
            </span>
          </div>
          <p className="text-[13px] font-bold text-slate-100 leading-relaxed min-h-[38px]">
            {typedText}
            <span className="inline-block w-1.5 h-3.5 bg-amber-300 ml-0.5 align-middle animate-pulse" />
          </p>
        </div>
      </div>

      {/* Bottom Cinema Control Bar */}
      <div className="safe-pb relative z-[60] shrink-0 bg-black/94 border-t border-white/10 px-3 py-2 flex items-center justify-between gap-2">
        <button
          id="btn-cinema-prev"
          type="button"
          disabled={idx === 0}
          onClick={handlePrev}
          className={`inline-flex items-center gap-0.5 px-2.5 py-1.5 rounded-full border text-[11.5px] font-bold transition ${
            idx === 0
              ? 'border-white/10 text-slate-600 cursor-not-allowed'
              : 'border-white/25 bg-white/10 text-slate-100 cursor-pointer active:scale-95'
          }`}
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>上一幕</span>
        </button>

        <button
          id="btn-cinema-pause"
          type="button"
          onClick={handleTogglePause}
          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-[11.5px] font-bold text-slate-100 cursor-pointer active:scale-95"
        >
          {paused ? <Play className="w-3.5 h-3.5 text-emerald-300" /> : <Pause className="w-3.5 h-3.5 text-amber-300" />}
          <span>{paused ? '播放' : '暫停'}</span>
        </button>

        <button
          id="btn-cinema-next"
          type="button"
          onClick={handleNext}
          className={`inline-flex items-center gap-0.5 px-3 py-1.5 rounded-full border text-[11.5px] font-black cursor-pointer active:scale-95 transition ${
            isLastSlide
              ? 'bg-amber-400 border-amber-200 text-[#1c1002] anim-tap-bounce'
              : 'bg-white/15 border-white/30 text-white'
          }`}
        >
          <span>{isLastSlide ? '睇 9:16 戰報卡' : '下一幕'}</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
