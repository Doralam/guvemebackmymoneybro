import React from 'react';
import { Volume2, VolumeX, Wifi, Flame, ShieldAlert, Receipt } from 'lucide-react';

export default function StatusBarHud({
  clock = '23:30',
  battery = 22,
  unbalanced = 0,
  peace = 100,
  chill = 0,
  muted = false,
  onToggleMute,
  onOpenReceipt,
  showNuke = false,
  onNuke,
  slamIn = false,
}) {
  const lowBat = battery <= 10;
  const peaceDanger = peace <= 30;
  const chillDanger = chill >= 70;

  return (
    <>
      <div
        className={`safe-pt shrink-0 bg-[#111b21]/95 backdrop-blur-md border-b border-white/10 z-30 ${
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

        {/* Row 2: High-pressure 3-metric HUD */}
        <div className="grid grid-cols-3 gap-1.5 px-2.5 pb-2 pt-1">
          <button
            id="hud-unbalanced-btn"
            type="button"
            onClick={onOpenReceipt}
            className={`flex flex-col items-start px-2.5 py-1.5 rounded-xl border text-left transition active:scale-95 cursor-pointer ${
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

          <div
            className={`flex flex-col justify-between px-2.5 py-1.5 rounded-xl border ${
              peaceDanger ? 'bg-rose-950/60 border-rose-500/55' : 'bg-slate-900/75 border-white/10'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-medium">
              <span className="flex items-center gap-1 text-slate-300">
                <ShieldAlert className={`w-3 h-3 ${peaceDanger ? 'text-rose-400' : 'text-sky-400'}`} />
                和平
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
          </div>

          <div
            className={`flex flex-col justify-between px-2.5 py-1.5 rounded-xl border ${
              chillDanger ? 'bg-indigo-950/80 border-red-500/65' : 'bg-slate-900/75 border-white/10'
            }`}
          >
            <div className="flex items-center justify-between text-[10px] font-medium">
              <span className="flex items-center gap-1 text-slate-300">
                <Flame className={`w-3 h-3 ${chillDanger ? 'text-red-400' : 'text-indigo-400'}`} />
                心寒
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
          </div>
        </div>
      </div>

      {/* Floating bottom-right red-glow nuke button unlocked at chill >= 80% */}
      {showNuke && (
        <button
          id="btn-nuke-flip"
          type="button"
          onClick={onNuke}
          className="anim-pulse-crimson absolute right-3 bottom-[112px] z-[45] px-3 py-2 rounded-full bg-gradient-to-r from-red-700 to-rose-600 border border-red-300/60 text-white text-[11.5px] font-black tracking-wide flex items-center gap-1 shadow-xl active:scale-90 transition cursor-pointer"
        >
          <span>💣 核爆攬炒</span>
        </button>
      )}
    </>
  );
}
