import React, { useEffect, useState } from 'react';
import { ChevronLeft, FastForward, Plane } from 'lucide-react';
import { playGlassCrack, playPayMeCoin, playUiTap, playWhatsAppDing } from '../utils/audio';

const CARD_STAGGER_MS = 380;
const BAR_SETTLE_MS = 900;

export default function EndingCinema({ ending, epilogues = [], onFinish }) {
  const timeline = [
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
  ];

  const [idx, setIdx] = useState(0);
  const [barProgress, setBarProgress] = useState(0);
  const [revealedCount, setRevealedCount] = useState(0);

  const current = timeline[idx] || timeline[0];
  const totalCards = current.cards?.length || 0;
  const allCardsShown = revealedCount >= totalCards;

  // Opening SFX for the ending
  useEffect(() => {
    if (ending.id === 'threads_nuke' || ending.id === 'revenge_god') {
      playGlassCrack();
    } else if (ending.id === 'central_tycoon') {
      playPayMeCoin();
    } else {
      playWhatsAppDing();
    }
  }, [ending.id]);

  // Smooth top progress bar fills to 100% over ~900ms and HOLDS (zero auto-skip!)
  useEffect(() => {
    setBarProgress(0);
    const start = performance.now();
    let rafId = null;
    const tick = (now) => {
      const p = Math.min(1, (now - start) / BAR_SETTLE_MS);
      setBarProgress(p);
      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };
    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [idx]);

  // Stagger notification cards in cleanly one by one every 380ms
  useEffect(() => {
    setRevealedCount(0);
    if (totalCards === 0) return undefined;
    const ids = [];
    for (let i = 0; i < totalCards; i += 1) {
      ids.push(
        setTimeout(() => {
          setRevealedCount((prev) => Math.max(prev, i + 1));
        }, 200 + i * CARD_STAGGER_MS)
      );
    }
    return () => {
      ids.forEach((id) => clearTimeout(id));
    };
  }, [idx, totalCards]);

  const goToSlide = (nextIdx) => {
    setIdx(nextIdx);
    if (ending.id === 'central_tycoon' || ending.id === 'revenge_god') {
      playPayMeCoin();
    } else {
      playWhatsAppDing();
    }
  };

  const handleAdvance = (e) => {
    e?.stopPropagation?.();
    if (!allCardsShown) {
      playUiTap();
      setRevealedCount(totalCards);
      setBarProgress(1);
      return;
    }
    if (idx + 1 < timeline.length) {
      goToSlide(idx + 1);
    } else {
      playUiTap();
      onFinish();
    }
  };

  const handlePrev = (e) => {
    e.stopPropagation();
    if (idx > 0) {
      playUiTap();
      setIdx(idx - 1);
    }
  };

  return (
    <div
      onClick={handleAdvance}
      className="flex-1 flex flex-col justify-between p-5 relative overflow-hidden text-white cursor-pointer"
      style={{ background: ending.accentBg }}
    >
      {/* Decorative coin rain for tycoon / revenge */}
      {(current.theme === 'coins' || current.theme === 'bank') && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="absolute text-lg"
              style={{
                left: `${(i * 19 + 5) % 94}%`,
                top: `-8%`,
                animation: `coin-fall ${2.1 + (i % 4) * 0.4}s linear ${(i % 5) * 0.22}s infinite`,
              }}
            >
              {i % 2 === 0 ? '🪙' : '💵'}
            </span>
          ))}
        </div>
      )}

      {/* Top segmented progress bars + skip */}
      <div className="safe-pt relative z-10 space-y-2.5">
        <div className="flex gap-1.5">
          {timeline.map((_, i) => (
            <div key={i} className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-100"
                style={{
                  width: i < idx ? '100%' : i === idx ? `${barProgress * 100}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-[11px] font-black tracking-wider px-2.5 py-0.5 rounded-full bg-black/45 border border-white/15 truncate"
            style={{ color: ending.color }}
          >
            結局 {ending.code} · {current.stage}
          </span>
          <button
            id="btn-skip-cinema"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onFinish();
            }}
            className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/45 border border-white/15 text-[11px] font-bold text-slate-200 cursor-pointer active:scale-95"
          >
            <span>跳過 &gt;&gt;</span>
            <FastForward className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main scene card (holds comfortably until player taps!) */}
      <div key={idx} className="my-auto relative z-10 space-y-3.5 anim-msg-pop py-2">
        <div className="inline-block px-3 py-1 rounded-full text-[11px] font-black bg-white/15 border border-white/25 text-amber-200">
          {current.badge}
        </div>
        <h2 className="text-[25px] font-black leading-tight tracking-tight">{current.headline}</h2>
        <p className="text-[14px] text-slate-200 leading-relaxed">{current.body}</p>

        {/* Special boarding pass for Central Tycoon */}
        {current.theme === 'flight' && (
          <div className="rounded-2xl bg-[#faf7f0] text-stone-900 p-4 shadow-2xl border border-stone-300">
            <div className="flex items-center justify-between border-b border-dashed border-stone-400 pb-2 mb-2">
              <div>
                <div className="text-[9px] font-bold text-stone-500">ASIA MILES AWARD</div>
                <div className="font-mono-num text-xl font-black">HKG</div>
              </div>
              <Plane className="w-5 h-5 text-emerald-700" />
              <div className="text-right">
                <div className="text-[9px] font-bold text-stone-500">CLASS J</div>
                <div className="font-mono-num text-xl font-black">NRT</div>
              </div>
            </div>
            <div className="flex justify-between text-[11px] font-bold">
              <span>PAX: 自由人 (YOU)</span>
              <span className="font-mono-num text-emerald-700">SEAT 11A · NO AA</span>
            </div>
          </div>
        )}

        {/* Staggered notification cards */}
        <div className="space-y-2.5 pt-1">
          {current.cards.map((card, cIdx) => {
            const visible = cIdx < revealedCount;
            return (
              <div
                key={cIdx}
                className={`rounded-2xl p-3.5 backdrop-blur-md border shadow-xl flex items-start gap-3 transition-all duration-300 ${
                  visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-3 pointer-events-none'
                } ${
                  current.theme === 'overdue' || current.theme === 'tokyo_trap'
                    ? 'bg-red-950/80 border-red-400/65'
                    : 'bg-black/48 border-white/15'
                }`}
              >
                <span className="text-xl shrink-0">{card.icon}</span>
                <div className="min-w-0">
                  <div className="text-[12.5px] font-extrabold text-white">{card.title}</div>
                  <div className="text-[12px] text-slate-200/90 leading-snug mt-0.5">{card.sub}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom manual navigation controls */}
      <div className="safe-pb relative z-10 flex items-center justify-center gap-2 pt-1">
        {idx > 0 && (
          <button
            id="btn-cinema-prev"
            type="button"
            onClick={handlePrev}
            className="inline-flex items-center gap-1 px-3 py-2 rounded-full bg-black/50 border border-white/20 text-[12px] font-bold text-slate-200 cursor-pointer active:scale-95 transition"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>上一幕</span>
          </button>
        )}
        <button
          id="btn-cinema-next"
          type="button"
          onClick={handleAdvance}
          className={`flex-1 max-w-[260px] py-2.5 px-4 rounded-full border text-[12.5px] font-black tracking-wide shadow-lg cursor-pointer active:scale-95 transition ${
            allCardsShown
              ? 'bg-amber-400/95 border-amber-200 text-[#1c1002] anim-tap-bounce'
              : 'bg-white/15 border-white/25 text-white'
          }`}
        >
          {!allCardsShown
            ? '輕撳即刻睇晒全部內容 ▼'
            : idx + 1 < timeline.length
              ? `輕撳睇下一幕 (${idx + 1}/${timeline.length}) ▼`
              : '睇 9:16 戰報結算卡 →'}
        </button>
      </div>
    </div>
  );
}
