import React, { useEffect, useState } from 'react';
import { FastForward, Plane } from 'lucide-react';
import { playWhatsAppDing, playPayMeCoin, playGlassCrack } from '../utils/audio';

const SCENE_DURATION_MS = 3800; // ~15s total with 3 scenes + butterfly epilogue scene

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
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (ending.id === 'threads_nuke' || ending.id === 'revenge_god') {
      playGlassCrack();
    } else if (ending.id === 'central_tycoon') {
      playPayMeCoin();
    } else {
      playWhatsAppDing();
    }
  }, [ending.id]);

  useEffect(() => {
    const start = performance.now();
    const interval = setInterval(() => {
      const elapsed = performance.now() - start;
      const p = Math.min(1, elapsed / SCENE_DURATION_MS);
      setProgress(p);
      if (p >= 1) {
        clearInterval(interval);
        if (idx + 1 < timeline.length) {
          setIdx((i) => i + 1);
          setProgress(0);
          if (ending.id === 'central_tycoon' || ending.id === 'revenge_god') {
            playPayMeCoin();
          } else {
            playWhatsAppDing();
          }
        } else {
          onFinish();
        }
      }
    }, 45);
    return () => clearInterval(interval);
  }, [idx, timeline.length]);

  const current = timeline[idx];

  return (
    <div
      className="flex-1 flex flex-col justify-between p-5 relative overflow-hidden text-white"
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

      {/* Top segmented story progress bars + skip */}
      <div className="safe-pt relative z-10 space-y-2.5">
        <div className="flex gap-1.5">
          {timeline.map((_, i) => (
            <div key={i} className="flex-1 h-1 rounded-full bg-white/25 overflow-hidden">
              <div
                className="h-full bg-white rounded-full transition-all duration-75"
                style={{
                  width: i < idx ? '100%' : i === idx ? `${progress * 100}%` : '0%',
                }}
              />
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <span
            className="text-[11px] font-black tracking-wider px-2.5 py-0.5 rounded-full bg-black/40 border border-white/15"
            style={{ color: ending.color }}
          >
            結局 {ending.code} · {current.stage}
          </span>
          <button
            id="btn-skip-cinema"
            type="button"
            onClick={onFinish}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/40 border border-white/15 text-[11px] font-bold text-slate-200 cursor-pointer active:scale-95"
          >
            <span>跳過</span>
            <FastForward className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main animated scene card */}
      <div key={idx} className="my-auto relative z-10 space-y-4 anim-msg-pop">
        <div className="inline-block px-3 py-1 rounded-full text-[11px] font-black bg-white/15 border border-white/25 text-amber-200">
          {current.badge}
        </div>
        <h2 className="text-[26px] font-black leading-tight tracking-tight">{current.headline}</h2>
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

        {/* Simulated notification cards */}
        <div className="space-y-2.5 pt-1">
          {current.cards.map((card, cIdx) => (
            <div
              key={cIdx}
              className={`rounded-2xl p-3.5 backdrop-blur-md border shadow-xl flex items-start gap-3 ${
                current.theme === 'overdue' || current.theme === 'tokyo_trap'
                  ? 'bg-red-950/80 border-red-400/65'
                  : 'bg-black/45 border-white/15'
              }`}
            >
              <span className="text-xl shrink-0">{card.icon}</span>
              <div className="min-w-0">
                <div className="text-[12.5px] font-extrabold text-white">{card.title}</div>
                <div className="text-[12px] text-slate-200/90 leading-snug mt-0.5">{card.sub}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Tap to advance */}
      <div className="safe-pb relative z-10 text-center">
        <button
          type="button"
          onClick={() => {
            if (idx + 1 < timeline.length) {
              setIdx((i) => i + 1);
              setProgress(0);
            } else {
              onFinish();
            }
          }}
          className="text-[11.5px] font-bold text-white/70 hover:text-white cursor-pointer px-4 py-1.5"
        >
          {idx + 1 < timeline.length ? '輕撳睇下一幕 →' : '撳入結算戰報卡 →'}
        </button>
      </div>
    </div>
  );
}
