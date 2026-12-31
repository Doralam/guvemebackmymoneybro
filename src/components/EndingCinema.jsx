import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FastForward,
  Pause,
  PhoneOff,
  Play,
  Plane,
  VolumeX,
} from 'lucide-react';
import { CharacterAvatar } from './CharacterAvatar';
import { getDisplayChar } from '../data/characters';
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

const ACT_DURATION_MS = 4400; // Comfortable reading pace (~13s across 3 core acts); final slide holds until tapped

const EXODUS_LIST = [
  { charId: 'ceci', text: 'Ceci 已離開群組' },
  { charId: 'hayden', text: 'Hayden 已離開群組' },
  { charId: 'bianca', text: 'Bianca 已離開群組' },
  { charId: 'queena', text: 'Queena 已離開群組' },
];

const THREADS_REACTIONS = [
  { charId: 'ceci', text: '你竟然開私谷數我？！' },
  { charId: 'bianca', text: '無恥！我要 unfollow 你！' },
  { charId: 'hayden', text: '退谷！咪再搵我！' },
];

const TOKYO_SPAM = [
  { charId: 'bianca', msg: '@你：人緣王幫手墊住 $38,400 訂機票啦 🥰' },
  { charId: 'queena', msg: '@你：酒店我要海景雙人房，記得碌你張卡儲 miles ✨' },
  { charId: 'hayden', msg: '@你：東京 5 日 4 夜自由行 (8) — 順手幫買 Disney 飛！' },
  { charId: 'ceci', msg: '@你：唔覆機係咪即係 ok 咗喇？😘' },
];

function shouldTickForChar(ch) {
  if (!ch) return false;
  return !/[\s…～！、，。·•?!.,\-\u200d\ufe0f]/u.test(ch) && !/\p{Extended_Pictographic}/u.test(ch);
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
    const count = isEmbers ? 40 : 68;
    const particles = Array.from({ length: count }).map(() =>
      isEmbers
        ? {
            x: Math.random() * width,
            y: Math.random() * height,
            r: 1.6 + Math.random() * 3.0,
            vy: 38 + Math.random() * 82,
            vx: (Math.random() - 0.5) * 26,
            alpha: 0.4 + Math.random() * 0.5,
            hue: 16 + Math.random() * 34,
            phase: Math.random() * Math.PI * 2,
          }
        : {
            x: Math.random() * (width + 120),
            y: Math.random() * height,
            len: 14 + Math.random() * 22,
            vy: 360 + Math.random() * 240,
            vx: -68 - Math.random() * 42,
            alpha: 0.14 + Math.random() * 0.28,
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
          p.x += (p.vx + Math.sin(p.phase) * 16) * dt;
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
      className="pointer-events-none absolute inset-0 z-[12] w-full h-full"
      aria-hidden="true"
    />
  );
}

function AvatarRow({ chars = [], ringClass = 'ring-white/30' }) {
  if (!chars || chars.length === 0) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 py-1">
      {chars.map((item) => {
        const ch = getDisplayChar(item.id, true);
        return (
          <div key={item.id} className="flex flex-col items-center w-[46px] shrink-0">
            <div className="relative">
              <CharacterAvatar
                charId={item.id}
                size={34}
                yoyoRevealed
                dimmed={Boolean(item.dimmed)}
                className={`ring-2 ${ringClass}`}
              />
            </div>
            <span className="text-[9px] font-black text-slate-100 mt-0.5 truncate max-w-full leading-tight">
              {ch.name.split(' ')[0]}
            </span>
            {item.badge && (
              <span
                className={`text-[8px] font-bold px-1 rounded leading-tight mt-0.5 truncate max-w-full ${
                  item.dimmed
                    ? 'bg-slate-800 text-slate-400 border border-white/10'
                    : 'bg-amber-400/20 text-amber-200 border border-amber-300/35'
                }`}
              >
                {item.badge}
              </span>
            )}
          </div>
        );
      })}
    </div>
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
              sceneImage: ending.artImage,
              camPos: '50% 45%',
              camScale: [1.0, 1.04],
              headline: '你今鋪所作所為嘅連鎖反應',
              body: '你每一個選擇，都喺佢哋嘅人生留低咗一條毒刺。',
              badge: '真實因果',
              featuredChars: [],
              cards: epilogues.map((ep) => ({
                icon: ep.icon,
                title: ep.tag,
                sub: ep.text,
                chars: ep.chars || [],
              })),
            },
          ]
        : []),
    ],
    [ending.artImage, ending.scenes, epilogues]
  );

  const [idx, setIdx] = useState(0);
  const [paused, setPaused] = useState(false);
  const [actProgress, setActProgress] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [panelShake, setPanelShake] = useState(false);
  const [flashKey, setFlashKey] = useState(0);
  const [revealedCount, setRevealedCount] = useState(0);
  const [zoomActive, setZoomActive] = useState(false);

  const onFinishRef = useRef(onFinish);
  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  const current = timeline[idx] || timeline[0];
  const isEpilogue = current.theme === 'butterfly';
  const isLastSlide = idx >= timeline.length - 1;
  const activeImage = current.sceneImage || ending.artImage;
  const [startScale, endScale] = current.camScale || [1.0, 1.06];

  // Preload ending artwork + all per-scene images immediately (zero flicker)
  useEffect(() => {
    const urls = new Set([ending.artImage]);
    (ending.scenes || []).forEach((s) => {
      if (s.sceneImage) urls.add(s.sceneImage);
    });
    urls.forEach((url) => {
      if (!url) return;
      const img = new window.Image();
      img.decoding = 'async';
      img.src = url;
    });
  }, [ending.artImage, ending.scenes]);

  // Auto-pause cinema whenever browser tab/app goes into background
  useEffect(() => {
    const onVis = () => {
      if (document.hidden) setPaused(true);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Reset slide state on ending change
  useEffect(() => {
    setIdx(0);
    setPaused(false);
    setActProgress(0);
    setRevealedCount(0);
    setPanelShake(false);
    setZoomActive(false);
  }, [ending.id]);

  // Gentle Ken Burns scale trigger on each act change
  useEffect(() => {
    setZoomActive(false);
    const raf = requestAnimationFrame(() => setZoomActive(true));
    return () => cancelAnimationFrame(raf);
  }, [ending.id, idx]);

  // Typewriter subtitle driver (skips ticks while hidden/paused)
  useEffect(() => {
    const target = current.body || '';
    const stepMs = ending.id === 'social_death' && idx === 0 ? 52 : 30;
    const chars = Array.from(target);
    let i = 0;
    setTypedText('');
    if (chars.length === 0) return undefined;

    const iv = setInterval(() => {
      if (document.hidden) return;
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

  // Auto-advance acts (~13s across Acts 0..2), HOLD on final slide
  useEffect(() => {
    setActProgress(0);
    if (paused || isLastSlide) {
      if (isLastSlide) setActProgress(1);
      return undefined;
    }

    const start = performance.now();
    let rafId = null;
    const tick = (now) => {
      if (document.hidden) return;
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

  // Per-ending, per-act SFX + panel-only impact shake + cascading card reveals
  useEffect(() => {
    const ids = [];
    setRevealedCount(0);
    setPanelShake(false);

    const pulsePanelShake = (ms = 360) => {
      setPanelShake(true);
      ids.push(setTimeout(() => setPanelShake(false), ms));
    };

    if (ending.id === 'revenge_god') {
      if (idx === 0) {
        playPayMeCoin();
        vibrate([30, 25, 45]);
        ids.push(setTimeout(() => setRevealedCount(1), 220));
      } else if (idx === 1) {
        playStampSlam();
        pulsePanelShake(380);
        vibrate([70, 35, 95]);
        EXODUS_LIST.forEach((_, i) => {
          ids.push(setTimeout(() => setRevealedCount(i + 1), 280 + i * 340));
        });
      } else {
        playWhatsAppDing();
      }
    } else if (ending.id === 'threads_nuke') {
      if (idx === 0) {
        playGlassCrack();
        pulsePanelShake(380);
        setFlashKey((k) => k + 1);
        vibrate([90, 35, 110]);
      } else if (idx === 1) {
        playWhatsAppDing();
        THREADS_REACTIONS.forEach((_, i) => {
          ids.push(setTimeout(() => setRevealedCount(i + 1), 220 + i * 320));
        });
      } else if (idx === 2) {
        playHeartacheThud();
        vibrate(90);
        ids.push(setTimeout(() => setRevealedCount(1), 240));
      }
    } else if (ending.id === 'social_death') {
      if (idx === 0) {
        playHeartbeatBeat();
        vibrate(80);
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
        ids.push(setTimeout(() => setRevealedCount(1), 240));
        ids.push(setTimeout(() => setRevealedCount(2), 780));
      }
    } else if (ending.id === 'fake_best_actor') {
      if (idx === 2) {
        pulsePanelShake(360);
        TOKYO_SPAM.forEach((_, i) => {
          ids.push(
            setTimeout(() => {
              setRevealedCount(i + 1);
              playWhatsAppDing();
              vibrate(25);
            }, 220 + i * 360)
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

  const renderMiddleCards = () => {
    if (isEpilogue) {
      return (
        <div className="space-y-2">
          {current.cards.map((c, ci) => (
            <div
              key={ci}
              className="anim-msg-pop rounded-2xl bg-[#0e1624]/92 border border-amber-300/35 px-3 py-2.5 flex items-start gap-2.5 shadow-lg"
            >
              {c.chars && c.chars.length > 0 ? (
                <div className="flex items-center -space-x-2 shrink-0 pt-0.5">
                  {c.chars.map((cid) => (
                    <CharacterAvatar
                      key={cid}
                      charId={cid}
                      size={28}
                      yoyoRevealed
                      className="ring-2 ring-[#0e1624]"
                    />
                  ))}
                </div>
              ) : (
                <span className="text-lg shrink-0">{c.icon}</span>
              )}
              <div className="min-w-0">
                <div className="text-[11px] font-black text-amber-200">{c.title}</div>
                <div className="text-[11px] text-slate-100 leading-snug mt-0.5">{c.sub}</div>
              </div>
            </div>
          ))}
        </div>
      );
    }

    // ① REVENGE GOD
    if (ending.id === 'revenge_god') {
      if (idx === 0) {
        return (
          <div className="space-y-2">
            {revealedCount >= 1 && (
              <div className="anim-msg-pop rounded-2xl bg-emerald-600/95 border border-emerald-200/80 px-3.5 py-2 shadow-[0_8px_24px_rgba(16,185,129,0.45)] flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-lg">💰</span>
                  <div>
                    <div className="text-[10px] font-black text-emerald-100">PayMe 入數確認</div>
                    <div className="font-mono-num text-[14px] font-black text-white">+$7,000+ 已穩袋</div>
                  </div>
                </div>
                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/20 text-white">7/7</span>
              </div>
            )}
            <div className="rounded-xl bg-[#0e1624]/88 border border-amber-400/30 px-2 py-1.5">
              <AvatarRow chars={current.featuredChars} ringClass="ring-emerald-400/75" />
            </div>
          </div>
        );
      }
      if (idx === 1) {
        return (
          <div className="space-y-1.5">
            {EXODUS_LIST.slice(0, revealedCount).map((row) => (
              <div
                key={row.charId}
                className="anim-msg-pop flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[#0f141e]/92 border border-amber-300/35 shadow"
              >
                <CharacterAvatar charId={row.charId} size={26} yoyoRevealed dimmed />
                <span className="text-[11px] font-bold text-amber-100 flex-1">🚪 {row.text}</span>
                <span className="text-[9.5px] font-black text-red-300">已退谷</span>
              </div>
            ))}
            {revealedCount === 0 && (
              <div className="rounded-xl bg-[#0e1624]/88 border border-amber-400/30 px-2 py-1.5">
                <AvatarRow chars={current.featuredChars} ringClass="ring-red-400/70" />
              </div>
            )}
          </div>
        );
      }
      return (
        <div className="rounded-2xl bg-[#101826]/92 border border-amber-300/35 px-3.5 py-2.5 flex items-center gap-3 shadow-lg">
          <span className="text-2xl">🍲</span>
          <div className="min-w-0">
            <div className="text-[11.5px] font-black text-amber-200">一人豪華和牛邊爐</div>
            <div className="text-[11px] text-slate-200 leading-snug">
              手機反轉靜音，唔使再幫任何人夾切餅費同計回贈。
            </div>
          </div>
        </div>
      );
    }

    // ② THREADS NUKE
    if (ending.id === 'threads_nuke') {
      if (idx === 0) {
        return (
          <div className="space-y-2">
            <div className="grid grid-cols-2 gap-2">
              {['bosco', 'jayden'].map((cid) => (
                <div
                  key={cid}
                  className="rounded-xl bg-[#1b0e12]/92 border border-red-400/40 px-2.5 py-2 flex items-center gap-2"
                >
                  <CharacterAvatar charId={cid} size={30} yoyoRevealed dimmed />
                  <div className="min-w-0">
                    <div className="text-[10.5px] font-black text-white truncate">
                      {getDisplayChar(cid, true).name}
                    </div>
                    <div className="text-[9.5px] font-bold text-red-300">🚫 已封鎖你</div>
                  </div>
                </div>
              ))}
            </div>
            <div className="rounded-xl bg-black/75 border border-white/10 px-3 py-1.5 text-[10.5px] text-slate-300 text-center">
              💥 8 人大谷核爆 · 全員瞬間已讀不回
            </div>
          </div>
        );
      }
      if (idx === 1) {
        return (
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-red-600/90 border border-amber-200/70 text-[10.5px] font-black text-white">
              <span>🧵 Threads 爆紅 · 48.2K Likes</span>
            </div>
            {THREADS_REACTIONS.slice(0, revealedCount).map((r) => (
              <div
                key={r.charId}
                className="anim-msg-pop flex items-center gap-2 rounded-xl bg-[#151824]/92 border border-red-400/35 px-2.5 py-1.5"
              >
                <CharacterAvatar charId={r.charId} size={26} yoyoRevealed />
                <div className="text-[11px] font-bold text-slate-100 truncate">
                  <span className="text-rose-300 mr-1">{getDisplayChar(r.charId, true).name}：</span>
                  {r.text}
                </div>
              </div>
            ))}
          </div>
        );
      }
      return (
        <div className="anim-toast-drop rounded-2xl bg-red-950/95 border-2 border-red-400 px-3.5 py-3 shadow-[0_8px_28px_rgba(220,38,38,0.55)] flex items-center gap-3">
          <span className="text-2xl">💳</span>
          <div className="min-w-0">
            <div className="text-[10.5px] font-black text-red-300">銀行月結單最後通牒</div>
            <div className="text-[13.5px] font-black text-white">尚欠卡數 $8,000.00（明日到期）</div>
            <div className="text-[10px] text-red-200 mt-0.5">逾期年息 35% · 今個月要食杯麵……</div>
          </div>
        </div>
      );
    }

    // ③ SOCIAL DEATH
    if (ending.id === 'social_death') {
      if (idx === 0) {
        return (
          <div className="space-y-1.5">
            <div className="rounded-xl bg-[#0b1626]/92 border border-sky-400/35 px-2 py-1.5">
              <AvatarRow chars={current.featuredChars} ringClass="ring-sky-400/75" />
            </div>
            <div className="text-center text-[10.5px] font-bold text-sky-300">
              6 人同時「正在輸入中…」→ 然後全場死寂
            </div>
          </div>
        );
      }
      if (idx === 1) {
        return (
          <div className="rounded-2xl bg-[#0c1422]/92 border border-pink-400/35 p-2.5 space-y-1.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CharacterAvatar charId="bianca" size={26} yoyoRevealed className="ring-2 ring-pink-400" />
                <span className="text-[11px] font-black text-white">Bianca 的 IG 限時動態</span>
              </div>
              <span className="text-[9.5px] font-bold text-pink-300">2 星期後</span>
            </div>
            <p className="text-[11px] text-slate-200">「真正嘅 besties 唔使多 ❤️」（特登冇 Tag 你）</p>
            <div className="flex items-center justify-center -space-x-1.5 pt-0.5">
              {(current.featuredChars || []).map((c) => (
                <CharacterAvatar
                  key={c.id}
                  charId={c.id}
                  size={24}
                  yoyoRevealed
                  className="ring-2 ring-[#0c1422]"
                />
              ))}
            </div>
          </div>
        );
      }
      return (
        <div className="rounded-2xl bg-[#0b1220]/94 border border-sky-300/30 p-3 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-black text-sky-200">
            <span>👻 ✨真．pilates &amp; matcha (7)</span>
            <span className="text-[9.5px] text-rose-300">冇你份</span>
          </div>
          <div className="flex items-center justify-center gap-1 flex-wrap">
            {(current.featuredChars || []).map((c) => (
              <CharacterAvatar
                key={c.id}
                charId={c.id}
                size={26}
                yoyoRevealed
                className="ring-1 ring-emerald-400/60"
              />
            ))}
            <div className="w-[26px] h-[26px] rounded-full bg-slate-800 border border-dashed border-slate-500 flex items-center justify-center text-[9px] font-black text-slate-400 opacity-60">
              你
            </div>
          </div>
        </div>
      );
    }

    // ④ CENTRAL TYCOON
    if (ending.id === 'central_tycoon') {
      if (idx === 0) {
        return (
          <div className="rounded-2xl bg-emerald-950/88 border border-emerald-400/50 px-3 py-2.5 flex items-center gap-3">
            <CharacterAvatar charId="hayden" size={38} yoyoRevealed className="ring-2 ring-emerald-400/60" />
            <div className="min-w-0">
              <div className="text-[11.5px] font-black text-emerald-200">全數回籠＋賣單收入穩袋</div>
              <div className="text-[11px] text-slate-200">Hayden 仲以為自己執到寶，實質你零蝕兼倒賺！</div>
            </div>
          </div>
        );
      }
      if (idx === 1) {
        return (
          <div className="rounded-2xl bg-[#111927]/95 border border-emerald-400/40 px-3.5 py-2.5 flex items-center justify-between gap-2 shadow-xl">
            <div className="flex items-center gap-2.5 min-w-0">
              <CharacterAvatar charId="hayden" size={38} yoyoRevealed dimmed className="ring-2 ring-red-400/50" />
              <div className="min-w-0">
                <div className="text-[12px] font-black text-white truncate">Hayden 來電（第 8 次）</div>
                <div className="text-[10px] text-amber-300 font-bold truncate">Finance 問點解張單有辣油…</div>
              </div>
            </div>
            <div className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-full bg-red-600/90 text-[10px] font-black text-white">
              <PhoneOff className="w-3 h-3" />
              <span>靜音1年</span>
            </div>
          </div>
        );
      }
      return (
        <div className="flex flex-col items-center gap-2">
          <div className="anim-msg-pop w-full rounded-2xl bg-[#faf7f0]/95 text-stone-900 px-4 py-2.5 shadow-xl border border-amber-300">
            <div className="flex items-center justify-between text-[11px] font-black text-stone-600">
              <span>HKG 香港</span>
              <Plane className="w-4 h-4 text-emerald-700" />
              <span>NRT 東京 · 11A</span>
            </div>
            <div className="text-[10px] font-bold text-emerald-800 text-center mt-0.5">
              CX504 · Asia Miles 商務艙單人遊（隔離無人 AA 制）
            </div>
          </div>
        </div>
      );
    }

    // ⑤ CWB SUCKER
    if (ending.id === 'cwb_sucker') {
      if (idx === 0) {
        return (
          <div className="rounded-2xl bg-slate-900/92 border border-sky-400/35 px-3.5 py-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-[10.5px] font-bold text-slate-400">儲蓄戶口可用結餘</div>
              <div className="font-mono-num text-[22px] font-black text-sky-300">$38.50</div>
            </div>
            <div className="text-right text-[10.5px] text-slate-300">
              <div>凍飲加 $3</div>
              <div className="text-rose-300 font-bold">都要諗三秒…</div>
            </div>
          </div>
        );
      }
      if (idx === 1) {
        return (
          <div className="rounded-2xl bg-[#0e1522]/94 border border-sky-300/35 px-3 py-2.5 flex items-center gap-3">
            <CharacterAvatar charId="bosco" size={38} yoyoRevealed className="ring-2 ring-sky-400/60" />
            <div className="min-w-0">
              <div className="text-[11px] font-black text-sky-200">⌚ bosco_lam 發佈了新貼文</div>
              <div className="text-[11px] text-slate-200 leading-snug">
                「終於入手 Dream Watch 勞力士，多謝自己今年努力 🫡」
              </div>
            </div>
          </div>
        );
      }
      return (
        <div className="space-y-1.5">
          {revealedCount >= 1 && (
            <div className="anim-msg-pop rounded-xl bg-slate-900/94 border border-pink-300/40 px-3 py-2 flex items-center gap-2.5">
              <CharacterAvatar charId="bianca" size={32} yoyoRevealed />
              <div className="min-w-0">
                <div className="text-[10.5px] font-black text-pink-300">Bianca 私訊</div>
                <div className="text-[11px] text-white leading-snug">
                  「Babe 下年我結婚你幫我做姊妹兼管人情數簿呀～」
                </div>
              </div>
            </div>
          )}
          {revealedCount >= 2 && (
            <div className="anim-msg-pop rounded-xl bg-slate-900/94 border border-sky-300/40 px-3 py-2 flex items-center gap-2.5">
              <span className="text-lg">🏦</span>
              <div className="min-w-0">
                <div className="text-[10.5px] font-black text-sky-300">即時批核廣告 · 年利率 1.88%</div>
                <div className="text-[11px] text-white">低息私人貸款即批 $50,000・唔使等朋友過數</div>
              </div>
            </div>
          )}
        </div>
      );
    }

    // ⑥ FAKE BEST ACTOR
    if (ending.id === 'fake_best_actor') {
      if (idx === 0) {
        return (
          <div className="rounded-2xl bg-violet-950/75 border border-violet-300/35 px-3.5 py-2.5 text-center">
            <div className="text-[12px] font-black text-violet-200">🎭 金像獎最佳和事佬</div>
            <div className="text-[11px] text-slate-200 mt-0.5">表面冇人反面，但你心入面已經死咗一半。</div>
          </div>
        );
      }
      if (idx === 1) {
        return (
          <div className="rounded-xl bg-[#111728]/90 border border-violet-300/30 px-2 py-1.5">
            <AvatarRow chars={current.featuredChars} ringClass="ring-violet-400/75" />
          </div>
        );
      }
      return (
        <div className="space-y-1.5">
          {TOKYO_SPAM.slice(0, revealedCount).map((row) => (
            <div
              key={row.charId}
              className="anim-toast-drop rounded-xl bg-indigo-950/95 border border-violet-300/60 px-2.5 py-1.5 flex items-center gap-2 shadow-lg"
            >
              <CharacterAvatar charId={row.charId} size={26} yoyoRevealed className="ring-1 ring-violet-300/60" />
              <span className="text-[10.5px] font-black text-white leading-snug">{row.msg}</span>
            </div>
          ))}
          {revealedCount === 0 && (
            <div className="rounded-xl bg-indigo-950/85 border border-violet-300/40 px-3 py-2 text-center text-[11px] font-black text-violet-200">
              ✈️ Bianca 已建立「東京 5 日 4 夜自由行 (8)」
            </div>
          )}
        </div>
      );
    }

    return null;
  };

  return (
    <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden bg-[#06090f] text-white">
      {/* Subtle blurred color-matched ambient backdrop */}
      <img
        src={activeImage}
        alt=""
        aria-hidden="true"
        draggable={false}
        className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-2xl brightness-[0.2] scale-125"
      />

      {/* 60fps Canvas Particles (fire embers for ②, slanted rain for ③ & ⑤) */}
      <ParticleCanvas mode={particleMode} />

      {/* Coin / banknote rain for Ending ④ */}
      {ending.id === 'central_tycoon' && !isEpilogue && (
        <div className="pointer-events-none absolute inset-0 z-[13] overflow-hidden">
          {Array.from({ length: 12 }).map((_, i) => (
            <span
              key={i}
              className="absolute text-base opacity-80"
              style={{
                left: `${(i * 19 + 4) % 94}%`,
                top: '-8%',
                animation: `coin-fall ${2.4 + (i % 4) * 0.45}s linear ${(i % 5) * 0.22}s infinite`,
              }}
            >
              {i % 2 === 0 ? '🪙' : '💵'}
            </span>
          ))}
        </div>
      )}

      {/* Subtle comic flash frame on artwork transition for Ending ② */}
      {flashKey > 0 && ending.id === 'threads_nuke' && (
        <div
          key={flashKey}
          className="anim-camera-flash pointer-events-none absolute inset-0 z-[48] bg-white"
        />
      )}

      {/* 1. Top Cinema Letterbox Bar + Progress Segments + Skip */}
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

      {/* 2. Dedicated Hero Artwork Panel (true 16:11 ratio — never shakes text or buttons!) */}
      <div
        onClick={handleNext}
        className={`relative z-[30] mx-3 mt-2.5 rounded-2xl overflow-hidden border-2 shadow-2xl shrink-0 cursor-pointer bg-[#0a1019] ${
          panelShake ? 'anim-shake-light' : ''
        } ${ending.id === 'social_death' ? 'anim-glitch-flicker' : ''}`}
        style={{ aspectRatio: '16 / 11', borderColor: `${ending.color}88` }}
      >
        <img
          src={activeImage}
          alt={ending.name}
          draggable={false}
          className={`w-full h-full object-cover ${
            isNukeCold
              ? 'saturate-[0.42] brightness-[0.75]'
              : isSuckerBleak
                ? 'saturate-[0.46] brightness-[0.78] hue-rotate-[-8deg]'
                : isActorCold
                  ? 'saturate-[0.55] brightness-[0.72] hue-rotate-[12deg]'
                  : isActorWarm
                    ? 'saturate-[1.1] brightness-[0.98] sepia-[0.1]'
                    : isEpilogue
                      ? 'brightness-[0.58] blur-[1px]'
                      : 'brightness-[0.98]'
          }`}
          style={{
            objectPosition: current.camPos || '50% 45%',
            transform: `scale(${zoomActive ? endScale : startScale})`,
            transition: 'transform 4200ms cubic-bezier(0.22, 1, 0.36, 1), filter 800ms ease',
            willChange: 'transform',
          }}
        />

        {/* Ending-specific in-frame mood overlays */}
        {isGoldGlow && (
          <div
            className="pointer-events-none absolute inset-0"
            style={{ boxShadow: 'inset 0 0 42px rgba(245, 158, 11, 0.45)' }}
          />
        )}
        {ending.id === 'central_tycoon' && (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="anim-lens-flare absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-transparent via-amber-100/45 to-transparent" />
          </div>
        )}
        {isActorCold && (
          <div
            className="anim-fade-black pointer-events-none absolute inset-0 bg-black"
            style={{ animationDelay: '1.6s', opacity: 0 }}
          />
        )}

        {/* Top-left scene badge */}
        <div
          className="pointer-events-none absolute top-2 left-2 px-2 py-0.5 rounded-full text-[9.5px] font-black border backdrop-blur-md"
          style={{
            color: '#fef3c7',
            borderColor: `${ending.color}99`,
            backgroundColor: 'rgba(6, 10, 18, 0.78)',
          }}
        >
          {current.badge}
        </div>

        {/* Ending ③ Act 1: In-frame Bianca IG Story pill */}
        {ending.id === 'social_death' && idx === 1 && (
          <div className="pointer-events-none absolute bottom-2 left-2 right-2 px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur-md border border-white/15 flex items-center gap-2">
            <CharacterAvatar charId="bianca" size={22} yoyoRevealed className="ring-1 ring-pink-400" />
            <span className="text-[10px] font-bold text-white truncate">
              bianca · 2 星期前 Omakase 限時動態
            </span>
          </div>
        )}

        {/* In-frame iconic stamps */}
        {ending.id === 'revenge_god' && idx === 1 && (
          <div className="anim-stamp-slam pointer-events-none absolute bottom-3 right-3 px-3 py-1 rounded-lg border-[3px] border-red-400 bg-red-950/90 text-[16px] font-black text-red-200 shadow-lg">
            群組已炸毀！
          </div>
        )}
        {ending.id === 'social_death' && idx === 0 && (
          <div className="anim-bill-8k-pulse pointer-events-none absolute bottom-2.5 right-2.5 px-3 py-1.5 rounded-xl bg-sky-950/88 border border-sky-300/75 text-center shadow-lg">
            <div className="text-[20px] font-black leading-none text-[#53BDEB]">✓✓</div>
            <div className="text-[9px] font-bold text-sky-200">已讀不回</div>
          </div>
        )}
        {ending.id === 'central_tycoon' && idx === 2 && (
          <div className="anim-stamp-slam pointer-events-none absolute bottom-3 right-3 px-3 py-1 rounded-lg border-[3px] border-amber-300 bg-amber-950/90 text-[15px] font-black text-amber-200 shadow-lg">
            資本主義勝利
          </div>
        )}
        {ending.id === 'threads_nuke' && idx === 2 && (
          <div className="pointer-events-none absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-md bg-red-950/90 border border-red-400/70 inline-flex items-center gap-1 text-[9.5px] font-black text-red-200">
            <VolumeX className="w-3 h-3" />
            <span>全員已靜音你</span>
          </div>
        )}
      </div>

      {/* 3. Dynamic Character & Story Card Zone (real CharacterAvatars + crisp context) */}
      <div
        onClick={handleNext}
        className="flex-1 min-h-0 overflow-y-auto slim-scroll relative z-[30] px-3 py-2 flex flex-col justify-center cursor-pointer"
      >
        {renderMiddleCards()}
      </div>

      {/* 4. Rock-Steady Subtitle Box (never shakes!) */}
      <div
        onClick={handleNext}
        className="relative z-[40] shrink-0 mx-3 mb-2 rounded-2xl bg-[#0a1019]/95 border border-white/15 px-3.5 py-2.5 shadow-xl cursor-pointer"
      >
        <div className="flex items-center justify-between gap-2 mb-0.5">
          <span className="text-[11.5px] font-black text-amber-200 truncate">{current.headline}</span>
          <span className="text-[9.5px] text-slate-400 shrink-0 font-mono-num">
            {idx + 1} / {timeline.length}
          </span>
        </div>
        <p className="text-[12.5px] font-bold text-slate-100 leading-relaxed min-h-[38px]">
          {typedText}
          <span className="inline-block w-1.5 h-3.5 bg-amber-300 ml-0.5 align-middle animate-pulse" />
        </p>
      </div>

      {/* 5. Bottom Cinema Control Bar */}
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
