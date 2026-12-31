import React, { useState } from 'react';
import { Download, RotateCcw, Lock, Trophy, CheckCircle2 } from 'lucide-react';
import { ENDINGS, ENDING_ORDER } from '../data/endings';
import { downloadBattleCardPng } from '../utils/cardCanvas';
import { countUnlockedEndings } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { ALL_OTHER_IDS } from '../data/characters';

export default function BattleReportCard({
  ending,
  netCost = 1000,
  totalCollected = 0,
  receiptSaleFee = 0,
  peace = 100,
  maxChill = 0,
  chiliOilCount = 0,
  sins = [],
  collection = {},
  onReplay,
}) {
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const unlockedCount = countUnlockedEndings(collection);
  const deltaFromFair = 1000 - netCost;
  const isGain = deltaFromFair >= 0;

  async function handleDownload() {
    if (downloading) return;
    setDownloading(true);
    try {
      await downloadBattleCardPng({
        ending,
        netCost,
        totalCollected,
        receiptSaleFee,
        peace,
        maxChill,
        chiliOilCount,
        sins,
        unlockedCount,
      });
      setDownloaded(true);
    } catch {
      // Fallback hint if browser restricts download
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col bg-[#070c14] text-slate-100 overflow-y-auto slim-scroll px-4 py-4 space-y-4">
      {/* Header badge */}
      <div className="text-center pt-1">
        <span
          className="inline-block px-3 py-0.5 rounded-full text-[11px] font-black border mb-1.5"
          style={{
            color: ending.color,
            borderColor: `${ending.color}66`,
            backgroundColor: `${ending.color}18`,
          }}
        >
          結局 {ending.code} · 9:16 分享戰報卡
        </span>
        <h2 className="text-[19px] font-black text-white">《{ending.name}》</h2>
      </div>

      {/* 9:16 styled oil-stained receipt × screenshot card */}
      <div className="thermal-paper rounded-2xl p-4 relative overflow-hidden shadow-[0_18px_45px_rgba(0,0,0,0.65)] border border-stone-300">
        {chiliOilCount >= 1 && (
          <div
            className="oil-stain absolute -top-6 -right-6 w-32 h-32 rounded-full"
            style={{
              background:
                'radial-gradient(circle, rgba(194,65,12,0.45) 0%, rgba(217,119,6,0.22) 55%, rgba(217,119,6,0) 78%)',
            }}
          />
        )}
        <div className="relative z-10 text-center border-b border-dashed border-stone-400 pb-3 mb-3">
          <div className="text-[11px] font-bold tracking-widest text-stone-500">
            滾得奢 · $8,000 地獄 AA 制
          </div>
          <div className="mt-2 inline-block px-3.5 py-1 rounded-xl bg-stone-900 text-[13px] font-black" style={{ color: ending.color }}>
            {ending.snarkyTitle}
          </div>
          <div className="text-[10.5px] font-bold text-stone-500 mt-2.5">最終淨支出（公平價 $1,000）</div>
          <div className={`font-mono-num text-[38px] font-black leading-none mt-1 ${isGain ? 'text-emerald-700' : 'text-red-700'}`}>
            ${Math.round(netCost).toLocaleString()}
          </div>
          <div className={`text-[12px] font-extrabold mt-1 ${isGain ? 'text-emerald-800' : 'text-red-800'}`}>
            {isGain
              ? netCost <= 0
                ? `倒賺 +$${Math.abs(Math.round(netCost)).toLocaleString()}！頂級精算師`
                : `慳咗 $${Math.round(deltaFromFair).toLocaleString()}`
              : `硬蝕 -$${Math.abs(Math.round(deltaFromFair)).toLocaleString()}`}
          </div>
        </div>

        {/* 3 Butterfly Sins */}
        <div className="relative z-10 space-y-1.5 mb-3">
          <div className="text-[10.5px] font-black text-amber-900 uppercase tracking-wider">
            本局 3 大蝴蝶效應罪狀 / 戰績
          </div>
          {sins.slice(0, 3).map((sin, i) => (
            <div key={i} className="text-[11.5px] font-bold text-stone-800 leading-snug flex gap-1.5">
              <span className="font-mono-num text-stone-500 shrink-0">{i + 1}.</span>
              <span>{sin}</span>
            </div>
          ))}
        </div>

        {/* Mini stats */}
        <div className="relative z-10 grid grid-cols-4 gap-1 bg-stone-200/70 rounded-xl p-2 text-center mb-3">
          <StatMini label="已收" val={`$${Math.round(totalCollected)}`} />
          <StatMini label="賣單" val={`$${Math.round(receiptSaleFee)}`} />
          <StatMini label="和平" val={`${Math.round(peace)}`} />
          <StatMini label="心寒" val={`${Math.round(maxChill)}%`} />
        </div>

        {/* 7 suspect anime portrait avatar strip */}
        <div className="relative z-10 border-t border-dashed border-stone-400 pt-2.5 flex flex-col items-center">
          <div className="text-[9.5px] font-black tracking-wider text-stone-500 uppercase mb-1.5">
            今夜 7 位找數疑犯
          </div>
          <div className="flex items-center justify-center -space-x-2">
            {ALL_OTHER_IDS.map((cid) => (
              <CharacterAvatar key={cid} charId={cid} size={30} yoyoRevealed className="ring-2 ring-[#faf7f0]" />
            ))}
          </div>
        </div>
      </div>

      {/* Primary CTAs */}
      <div className="grid grid-cols-2 gap-2">
        <button
          id="btn-download-png"
          type="button"
          onClick={handleDownload}
          disabled={downloading}
          className="py-3 px-3 rounded-xl bg-emerald-500 text-[#041410] font-black text-[12.5px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
        >
          {downloaded ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
          <span>{downloading ? '繪製中…' : downloaded ? '已下載 PNG' : '下載 9:16 戰報'}</span>
        </button>
        <button
          id="btn-replay-game"
          type="button"
          onClick={onReplay}
          className="py-3 px-3 rounded-xl bg-white/10 border border-white/20 text-white font-black text-[12.5px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>即刻再玩一次</span>
        </button>
      </div>

      {/* Endings Collection Gallery */}
      <div className="rounded-2xl bg-[#101826] border border-white/10 p-3.5 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5 text-[12.5px] font-black text-white">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>結局圖鑑</span>
          </div>
          <span className="font-mono-num text-[12px] font-black text-amber-300">
            已收集結局：{unlockedCount} / 6
          </span>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {ENDING_ORDER.map((eid) => {
            const e = ENDINGS[eid];
            const unlocked = Boolean(collection[eid]);
            const isCurrent = eid === ending.id;
            return (
              <div
                key={eid}
                className={`rounded-xl px-3 py-2 border flex items-start gap-2.5 ${
                  unlocked
                    ? isCurrent
                      ? 'bg-white/10 border-amber-400/60'
                      : 'bg-white/5 border-white/15'
                    : 'bg-black/35 border-white/5 opacity-75'
                }`}
              >
                <div
                  className="w-7 h-7 rounded-lg shrink-0 flex items-center justify-center text-xs font-black"
                  style={{
                    backgroundColor: unlocked ? `${e.color}28` : '#1e293b',
                    color: unlocked ? e.color : '#64748b',
                  }}
                >
                  {unlocked ? e.code : <Lock className="w-3.5 h-3.5" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[12px] font-extrabold text-white flex items-center gap-1.5">
                    <span className="truncate">{unlocked ? e.name : `未解鎖結局 ${e.code} ???`}</span>
                    {isCurrent && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded bg-amber-400 text-stone-950 font-black">
                        本局
                      </span>
                    )}
                  </div>
                  <p className="text-[10.5px] text-slate-400 leading-snug mt-0.5">
                    {unlocked ? e.snarkyTitle : `解鎖條件：${e.unlockHint}`}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="safe-pb h-2" />
    </div>
  );
}

function StatMini({ label, val }) {
  return (
    <div>
      <div className="text-[9.5px] font-bold text-stone-500">{label}</div>
      <div className="font-mono-num text-[11px] font-black text-stone-900">{val}</div>
    </div>
  );
}
