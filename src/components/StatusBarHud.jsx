import React, { useState } from 'react';
import { Volume2, VolumeX, Wifi, Flame, ShieldAlert, Receipt, HelpCircle, X } from 'lucide-react';

export default function StatusBarHud({
  clock = '23:30',
  battery = 22,
  unbalanced = 0,
  peace = 100,
  chill = 0,
  muted = false,
  onToggleMute,
  onOpenReceipt,
  canOpenReceipt = true,
  billSent = false,
  showGuideTip = false,
  onDismissGuideTip,
  slamIn = false,
}) {
  const [infoOpen, setInfoOpen] = useState(false);

  const lowBat = battery <= 10;
  const peaceDanger = peace <= 30;
  const chillDanger = chill >= 70;

  return (
    <div
      className={`safe-pt shrink-0 bg-[#111b21]/95 backdrop-blur-md border-b border-white/10 z-[75] relative ${
        slamIn ? 'anim-hud-slam' : ''
      }`}
    >
      {/* Row 1: iOS Status Bar */}
      <div className="flex items-center justify-between px-4 h-7 text-[11px] font-semibold text-slate-200">
        <div className="flex items-center gap-2">
          <span className="font-mono-num tracking-tight">{clock}</span>
          <span className="text-[10px] text-slate-400 font-medium">CSL 5G</span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            id="hud-mute-btn"
            type="button"
            onClick={onToggleMute}
            className="p-1 -m-1 text-slate-300 hover:text-white cursor-pointer"
            aria-label={muted ? '開啟音效' : '靜音'}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-400" />}
          </button>
          <Wifi className="w-3.5 h-3.5 text-slate-300" />
          <div className={`flex items-center gap-1 ${lowBat ? 'text-red-400 anim-blink-red' : 'text-slate-200'}`}>
            <span className="font-mono-num text-[10.5px] font-bold">{battery}%</span>
            <div className="w-5 h-2.5 rounded-[3px] border border-current p-[1px] relative flex items-center">
              <div
                className={`h-full rounded-[1px] transition-all duration-500 ${
                  lowBat ? 'bg-red-500' : battery <= 15 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.max(8, Math.min(100, battery * 3))}%` }}
              />
              <div className="absolute -right-[2.5px] top-1/2 -translate-y-1/2 w-[2px] h-1 bg-current rounded-r-[1px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Always-visible high-pressure 3-metric HUD */}
      <div className="grid grid-cols-3 gap-1.5 px-2.5 pb-2 pt-1">
        {billSent ? (
          <div className="flex flex-col items-start px-2.5 py-1.5 rounded-xl border bg-emerald-950/55 border-emerald-500/40 text-left">
            <div className="flex items-center gap-1 text-[10px] text-slate-300 font-medium">
              <Receipt className="w-3 h-3 text-emerald-400" />
              <span>帳單狀態</span>
            </div>
            <div className="text-[12.5px] font-extrabold leading-tight mt-0.5 text-emerald-300">
              追數中
            </div>
          </div>
        ) : (
          <button
            id="hud-unbalanced-btn"
            type="button"
            disabled={!canOpenReceipt}
            onClick={canOpenReceipt ? onOpenReceipt : undefined}
            className={`flex flex-col items-start px-2.5 py-1.5 rounded-xl border text-left transition ${
              canOpenReceipt ? 'active:scale-95 cursor-pointer' : 'opacity-80 cursor-default'
            } ${
              unbalanced === 0
                ? 'bg-emerald-950/55 border-emerald-500/40'
                : 'bg-amber-950/55 border-amber-500/50'
            }`}
          >
            <div className="flex items-center gap-1 text-[10px] text-slate-300 font-medium">
              <Receipt className="w-3 h-3 text-amber-400" />
              <span>未平差額</span>
            </div>
            <div
              className={`font-mono-num text-[13.5px] font-extrabold leading-tight mt-0.5 ${
                unbalanced === 0 ? 'text-emerald-300' : unbalanced > 0 ? 'text-amber-300' : 'text-sky-300'
              }`}
            >
              {unbalanced > 0 ? `+$${unbalanced}` : unbalanced < 0 ? `-$${Math.abs(unbalanced)}` : '$0 ✓'}
            </div>
          </button>
        )}

        <button
          id="hud-peace-btn"
          type="button"
          onClick={() => {
            setInfoOpen((o) => !o);
            onDismissGuideTip?.();
          }}
          className={`flex flex-col justify-between px-2.5 py-1.5 rounded-xl border text-left transition active:scale-95 cursor-pointer ${
            peaceDanger ? 'bg-rose-950/60 border-rose-500/55' : 'bg-slate-900/75 border-white/10 hover:border-sky-400/40'
          }`}
          aria-label="查看和平值說明"
        >
          <div className="flex items-center justify-between text-[10px] font-medium w-full">
            <span className="flex items-center gap-0.5 text-slate-300">
              <ShieldAlert className={`w-3 h-3 ${peaceDanger ? 'text-rose-400' : 'text-sky-400'}`} />
              <span>和平</span>
              <HelpCircle className="w-2.5 h-2.5 text-slate-400/80 ml-0.5" />
            </span>
            <span className={`font-mono-num font-bold ${peaceDanger ? 'text-rose-300' : 'text-sky-200'}`}>
              {peace}
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-1">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                peaceDanger ? 'bg-rose-500' : peace <= 60 ? 'bg-amber-400' : 'bg-emerald-400'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, peace))}%` }}
            />
          </div>
        </button>

        <button
          id="hud-chill-btn"
          type="button"
          onClick={() => {
            setInfoOpen((o) => !o);
            onDismissGuideTip?.();
          }}
          className={`flex flex-col justify-between px-2.5 py-1.5 rounded-xl border text-left transition active:scale-95 cursor-pointer ${
            chillDanger ? 'bg-indigo-950/80 border-red-500/65' : 'bg-slate-900/75 border-white/10 hover:border-indigo-400/40'
          }`}
          aria-label="查看心寒值說明"
        >
          <div className="flex items-center justify-between text-[10px] font-medium w-full">
            <span className="flex items-center gap-0.5 text-slate-300">
              <Flame className={`w-3 h-3 ${chillDanger ? 'text-red-400' : 'text-indigo-400'}`} />
              <span>心寒</span>
              <HelpCircle className="w-2.5 h-2.5 text-slate-400/80 ml-0.5" />
            </span>
            <span className={`font-mono-num font-bold ${chillDanger ? 'text-red-300' : 'text-indigo-200'}`}>
              {chill}%
            </span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden mt-1">
            <div
              className={`h-full rounded-full transition-all duration-300 ${
                chill >= 80 ? 'bg-red-500' : chill >= 60 ? 'bg-orange-400' : 'bg-indigo-400'
              }`}
              style={{ width: `${Math.max(0, Math.min(100, chill))}%` }}
            />
          </div>
        </button>
      </div>

      {/* First-time compact dismissible guide tip strip */}
      {showGuideTip && !infoOpen && (
        <button
          id="hud-guide-tip"
          type="button"
          onClick={() => {
            setInfoOpen(true);
            onDismissGuideTip?.();
          }}
          className="w-full px-3 py-1 bg-indigo-950/90 border-t border-indigo-400/30 text-[10px] font-bold text-indigo-100 flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="truncate">💡 撳「和平／心寒」睇說明：和平歸 0 會走數 · 心寒 ≥70% 可反枱</span>
          <span className="text-amber-300 shrink-0">睇詳情</span>
        </button>
      )}

      {/* Sleek Floating Explanation Popover */}
      {infoOpen && (
        <>
          <div
            onClick={() => setInfoOpen(false)}
            className="fixed inset-0 z-[90] bg-black/45"
            aria-hidden="true"
          />
          <div
            id="hud-stats-popover"
            className="anim-msg-pop absolute left-2.5 right-2.5 top-[calc(100%+6px)] z-[92] rounded-2xl bg-[#0f172a]/98 backdrop-blur-xl border border-amber-300/45 p-3.5 shadow-[0_18px_48px_rgba(0,0,0,0.85)] space-y-2.5 text-left"
          >
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-black text-amber-200">數值說明</span>
              <button
                type="button"
                onClick={() => setInfoOpen(false)}
                className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:text-white cursor-pointer"
                aria-label="關閉說明"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="rounded-xl bg-sky-950/45 border border-sky-400/30 p-2.5 space-y-1">
              <div className="flex items-center justify-between text-[11.5px] font-black text-sky-200">
                <span>🛡️ 和平值（目前 {peace}）</span>
                <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-200">0–100</span>
              </div>
              <p className="text-[11px] text-slate-200 leading-snug">
                呢班友肯唔肯找數嘅「假面耐性」。跌到 <span className="text-rose-300 font-black">0</span> 即全場反面社死兼集體走數！踢爆私訊、收貴精明怪、Send 錯谷都會扣。
              </p>
            </div>

            <div className="rounded-xl bg-indigo-950/55 border border-indigo-400/35 p-2.5 space-y-1">
              <div className="flex items-center justify-between text-[11.5px] font-black text-indigo-200">
                <span>🥶 心寒值（目前 {chill}%）</span>
                <span className="text-[9.5px] px-1.5 py-0.5 rounded bg-indigo-500/20 text-indigo-200">0%–100%</span>
              </div>
              <p className="text-[11px] text-slate-200 leading-snug">
                忍氣吞聲累積嘅「頂唔順指數」。
                <span className="text-amber-300 font-bold"> ≥60%</span> 收齊錢後解鎖隱藏神結局；
                <span className="text-orange-300 font-bold"> ≥70%</span> 解鎖【長撳 1.5 秒唔忍啦】；
                <span className="text-red-300 font-bold"> ≥80%</span> 解鎖【💣 核爆攬炒】。
              </p>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
