import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Download,
  Eye,
  Film,
  Lock,
  Play,
  RotateCcw,
  Share2,
  Sparkles,
  Trash2,
  Trophy,
  X,
} from 'lucide-react';
import { ENDINGS, ENDING_ORDER } from '../data/endings';
import { downloadBattleCardPng } from '../utils/cardCanvas';
import { shareBattleReport } from '../utils/share';
import { countUnlockedEndings } from '../utils/storage';
import { CharacterAvatar } from './CharacterAvatar';
import { ALL_OTHER_IDS } from '../data/characters';
import { playUiTap } from '../utils/audio';

export default function BattleReportCard({
  ending,
  actualRunEndingId = null,
  netCost = 1000,
  totalCollected = 0,
  receiptSaleFee = 0,
  peace = 100,
  maxChill = 0,
  chiliOilCount = 0,
  sins = [],
  collection = {},
  onReplay,
  onWatchEnding,
  onResetMemory,
}) {
  const [previewEndingId, setPreviewEndingId] = useState(ending.id);
  const [modalEndingId, setModalEndingId] = useState(null);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [shareStatus, setShareStatus] = useState(''); // '' | 'sharing' | 'shared' | 'copied'
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setPreviewEndingId(ending.id);
    setDownloaded(false);
    setShareStatus('');
  }, [ending.id]);

  // Preload all 6 ending artwork WebPs so gallery thumbnails render instantly without flicker
  useEffect(() => {
    ENDING_ORDER.forEach((eid) => {
      const url = ENDINGS[eid]?.artImage;
      if (!url) return;
      const img = new window.Image();
      img.decoding = 'async';
      img.src = url;
    });
  }, []);

  const unlockedCount = countUnlockedEndings(collection);
  const allClear = unlockedCount >= 6;
  const hideReportCard = actualRunEndingId === null && unlockedCount === 0;
  const shownEnding = ENDINGS[previewEndingId] || ending;
  const isPreviewingOther = shownEnding.id !== ending.id;
  const modalEnding = modalEndingId ? ENDINGS[modalEndingId] : null;
  const shownNetCost = isPreviewingOther
    ? (collection[shownEnding.id]?.lastNetCost ?? netCost)
    : netCost;
  const deltaFromFair = 1000 - shownNetCost;
  const isGain = deltaFromFair >= 0;

  const cardParams = {
    ending: shownEnding,
    netCost: shownNetCost,
    totalCollected,
    receiptSaleFee,
    peace,
    maxChill,
    chiliOilCount,
    sins,
    unlockedCount,
  };

  async function handleDownload() {
    if (downloading) return;
    playUiTap();
    setDownloading(true);
    try {
      await downloadBattleCardPng(cardParams);
      setDownloaded(true);
    } catch {
      // Ignore restricted download environments
    } finally {
      setDownloading(false);
    }
  }

  async function handleShare() {
    if (shareStatus === 'sharing') return;
    playUiTap();
    setShareStatus('sharing');
    const res = await shareBattleReport({
      ending: shownEnding,
      netCost: shownNetCost,
      cardParams,
    });
    if (res.method === 'clipboard' && res.ok) {
      setShareStatus('copied');
    } else if (res.ok) {
      setShareStatus('shared');
    } else {
      setShareStatus('');
    }
    setTimeout(() => setShareStatus(''), 2600);
  }

  return (
    /* Non-flex scroll wrapper prevents any card child from getting flex-squished into a flat pill! */
    <div className="flex-1 min-h-0 overflow-y-auto slim-scroll bg-[#070c14] text-slate-100">
      <div className="px-4 py-4 space-y-4">
        {hideReportCard ? (
          <div className="text-center pt-2 pb-1 space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[11px] font-black border border-amber-400/50 bg-amber-500/15 text-amber-200">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              <span>6 大結局收集冊</span>
            </span>
            <h2 className="text-[20px] font-black text-white leading-tight">
              解鎖屬於你嘅拆數傳奇
            </h2>
            <p className="text-[12px] text-slate-400 leading-relaxed max-w-[290px] mx-auto">
              你仲未完成過任何一局！返去入席拆數，解鎖 6 種截然不同嘅港式結局動態漫畫同 9:16 戰報卡。
            </p>
            <div className="pt-1">
              <button
                id="btn-replay-game"
                type="button"
                onClick={() => {
                  playUiTap();
                  onReplay();
                }}
                className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-xl bg-amber-400 text-[#1c1002] font-black text-[12.5px] active:scale-95 transition cursor-pointer shadow-lg"
              >
                <RotateCcw className="w-4 h-4" />
                <span>返回封面即刻開局</span>
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Header badge */}
            <div className="text-center pt-1 space-y-1">
              <span
                className="inline-block px-3 py-0.5 rounded-full text-[11px] font-black border"
                style={{
                  color: shownEnding.color,
                  borderColor: `${shownEnding.color}66`,
                  backgroundColor: `${shownEnding.color}18`,
                }}
              >
                結局 {shownEnding.code} · 9:16 分享戰報卡
              </span>
              <h2 className="text-[20px] font-black text-white leading-tight">
                《{shownEnding.name}》
              </h2>
              {isPreviewingOther && (
                <button
                  type="button"
                  onClick={() => {
                    playUiTap();
                    setPreviewEndingId(ending.id);
                    setDownloaded(false);
                  }}
                  className="mt-1 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-[10.5px] font-bold text-amber-200 cursor-pointer active:scale-95"
                >
                  返回本局戰報 ({ending.code})
                </button>
              )}
            </div>

            {/* Full-size live 9:16 Battle Report Card preview (dark-luxury art + oil-stained receipt) */}
            <div
              className="rounded-2xl overflow-hidden shadow-[0_18px_48px_rgba(0,0,0,0.72)] border-2"
              style={{ borderColor: `${shownEnding.color}aa`, backgroundColor: '#0a1019' }}
            >
              {/* Poster Top Hero Illustration (strictly pure cropped anime artwork, zero fake buttons!) */}
              <div
                className="relative w-full bg-[#0f172a] overflow-hidden"
                style={{ aspectRatio: '16 / 11' }}
              >
                <img
                  src={shownEnding.artImage}
                  alt={shownEnding.name}
                  draggable={false}
                  className="w-full h-full object-cover object-center block"
                />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#0a1019] via-[#0a1019]/55 to-transparent" />
            <div
              className="pointer-events-none absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-black border backdrop-blur-md"
              style={{
                color: '#fef3c7',
                backgroundColor: 'rgba(10,16,25,0.78)',
                borderColor: `${shownEnding.color}aa`,
              }}
            >
              {shownEnding.snarkyTitle}
            </div>
            {onWatchEnding && (
              <button
                id="btn-rewatch-current"
                type="button"
                onClick={() => {
                  playUiTap();
                  onWatchEnding(shownEnding.id);
                }}
                className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md border border-white/25 text-[10.5px] font-bold text-amber-200 active:scale-95 cursor-pointer"
              >
                <Film className="w-3 h-3" />
                <span>重溫動態漫畫</span>
              </button>
            )}
          </div>

          {/* Oil-stained thermal receipt dynamic stats panel */}
          <div className="thermal-paper p-4 relative overflow-hidden">
            {chiliOilCount >= 1 && (
              <div
                className="oil-stain absolute -top-6 -right-6 w-32 h-32 rounded-full"
                style={{
                  background:
                    'radial-gradient(circle, rgba(194,65,12,0.42) 0%, rgba(217,119,6,0.2) 55%, rgba(217,119,6,0) 78%)',
                }}
              />
            )}

            <div className="relative z-10 text-center border-b border-dashed border-stone-400 pb-3 mb-3">
              <div className="text-[10px] font-black tracking-[0.18em] text-stone-500">
                滾得奢 · $8,000 地獄 AA 制
              </div>
              <div className="text-[10.5px] font-bold text-stone-500 mt-1.5">
                最終淨支出（公平價 $1,000）
              </div>
              <div
                className={`font-mono-num text-[36px] font-black leading-none mt-1 ${
                  isGain ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                ${Math.round(shownNetCost).toLocaleString()}
              </div>
              <div
                className={`text-[12px] font-extrabold mt-1 ${
                  isGain ? 'text-emerald-800' : 'text-red-800'
                }`}
              >
                {isGain
                  ? shownNetCost <= 0
                    ? `倒賺 +$${Math.abs(Math.round(shownNetCost)).toLocaleString()}！頂級精算師`
                    : `慳咗 $${Math.round(deltaFromFair).toLocaleString()}`
                  : `硬蝕 -$${Math.abs(Math.round(deltaFromFair)).toLocaleString()}`}
              </div>
            </div>

            {/* 4-metric bar */}
            <div className="relative z-10 grid grid-cols-4 gap-1 bg-stone-200/80 rounded-xl p-2 text-center mb-3">
              <StatMini label="已收" val={`$${Math.round(totalCollected)}`} />
              <StatMini label="賣單" val={`$${Math.round(receiptSaleFee)}`} />
              <StatMini label="和平" val={`${Math.round(peace)}`} />
              <StatMini label="心寒" val={`${Math.round(maxChill)}%`} />
            </div>

            {/* Signature quote */}
            {shownEnding.quote && (
              <p className="relative z-10 text-center text-[12px] font-black text-stone-900 bg-stone-200/55 border border-stone-300/80 rounded-xl px-3 py-2 mb-3 leading-snug">
                {shownEnding.quote}
              </p>
            )}

            {/* 3 Butterfly Sins */}
            <div className="relative z-10 space-y-1.5 mb-3">
              <div className="text-[10.5px] font-black text-amber-900 uppercase tracking-wider">
                本局 3 大蝴蝶效應罪狀 / 戰績
              </div>
              {sins.slice(0, 3).map((sin, i) => (
                <div
                  key={i}
                  className="text-[11.5px] font-bold text-stone-800 leading-snug flex gap-1.5"
                >
                  <span className="font-mono-num text-stone-500 shrink-0">{i + 1}.</span>
                  <span>{sin}</span>
                </div>
              ))}
            </div>

            {/* 7 suspect circular anime portraits */}
            <div className="relative z-10 border-t border-dashed border-stone-400 pt-2.5 flex flex-col items-center">
              <div className="text-[9.5px] font-black tracking-wider text-stone-500 uppercase mb-1.5">
                今夜 7 位找數疑犯
              </div>
              <div className="flex items-center justify-center -space-x-2">
                {ALL_OTHER_IDS.map((cid) => (
                  <CharacterAvatar
                    key={cid}
                    charId={cid}
                    size={30}
                    yoyoRevealed
                    className="ring-2 ring-[#faf7f0]"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Primary CTAs */}
        <div className="space-y-2">
          <div className="grid grid-cols-2 gap-2">
            <button
              id="btn-share-report"
              type="button"
              onClick={handleShare}
              disabled={shareStatus === 'sharing'}
              className="py-3 px-3 rounded-xl bg-amber-400 text-[#1c1002] font-black text-[12.5px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer shadow-lg"
            >
              {shareStatus === 'copied' || shareStatus === 'shared' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Share2 className="w-4 h-4" />
              )}
              <span>
                {shareStatus === 'sharing'
                  ? '分享中…'
                  : shareStatus === 'copied'
                    ? '已複製連結！'
                    : shareStatus === 'shared'
                      ? '已分享！'
                      : '分享戰績'}
              </span>
            </button>
            <button
              id="btn-download-png"
              type="button"
              onClick={handleDownload}
              disabled={downloading}
              className="py-3 px-3 rounded-xl bg-emerald-500 text-[#041410] font-black text-[12.5px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer shadow-lg"
            >
              {downloaded ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
              <span>{downloading ? '繪製中…' : downloaded ? '已下載 PNG' : '下載 PNG'}</span>
            </button>
          </div>
          <button
            id="btn-replay-game"
            type="button"
            onClick={() => {
              playUiTap();
              onReplay();
            }}
            className="w-full py-2.5 px-3 rounded-xl bg-white/10 border border-white/20 text-white font-black text-[12.5px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>即刻再玩一次</span>
          </button>
        </div>
          </>
        )}

        {/* 2×3 Visual Collector Endings Gallery */}
        <div className="rounded-2xl bg-[#101826] border border-white/10 p-3.5 space-y-3">
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[13px] font-black text-white">
                <Trophy className="w-4 h-4 text-amber-400" />
                <span>結局收集冊</span>
              </div>
              {allClear ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-[#1c1002] text-[10px] font-black shadow-[0_0_16px_rgba(251,191,36,0.55)]">
                  <Sparkles className="w-3 h-3" />
                  <span>6/6 ALL CLEAR!</span>
                </span>
              ) : (
                <span className="font-mono-num text-[11.5px] font-black text-amber-300">
                  已收集結局：{unlockedCount} / 6
                </span>
              )}
            </div>
            <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-500"
                style={{
                  width: `${(unlockedCount / 6) * 100}%`,
                  background: allClear
                    ? 'linear-gradient(90deg, #f59e0b, #fef08a, #f59e0b)'
                    : 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                }}
              />
            </div>
          </div>

          {/* 2-col × 3-row visual grid */}
          <div className="grid grid-cols-2 gap-2.5">
            {ENDING_ORDER.map((eid) => {
              const e = ENDINGS[eid];
              const unlocked = Boolean(collection[eid]);
              const isCurrent = eid === actualRunEndingId;

              if (unlocked) {
                return (
                  <button
                    key={eid}
                    id={`gallery-card-${eid}`}
                    type="button"
                    onClick={() => {
                      playUiTap();
                      setModalEndingId(eid);
                    }}
                    className={`group text-left rounded-xl overflow-hidden bg-[#0a1019] border transition active:scale-[0.97] cursor-pointer flex flex-col ${
                      isCurrent
                        ? 'border-amber-300 shadow-[0_0_18px_rgba(251,191,36,0.4)]'
                        : 'border-amber-400/35 hover:border-amber-300/75'
                    }`}
                  >
                    <div
                      className="relative w-full overflow-hidden bg-slate-900"
                      style={{ aspectRatio: '4 / 3' }}
                    >
                      <img
                        src={e.artImage}
                        alt={e.name}
                        draggable={false}
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-black/80 to-transparent" />
                      <span
                        className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-black/75 border text-[9.5px] font-black"
                        style={{ color: e.color, borderColor: `${e.color}80` }}
                      >
                        {e.code}
                      </span>
                      {isCurrent && (
                        <span className="absolute top-1.5 right-1.5 px-1.5 py-0.5 rounded bg-amber-400 text-[#1c1002] text-[9px] font-black shadow">
                          本局
                        </span>
                      )}
                      <span className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-black/78 border border-white/25 text-[9px] font-bold text-amber-200">
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>重溫</span>
                      </span>
                    </div>
                    <div className="p-2 space-y-0.5">
                      <div className="text-[11px] font-black text-white leading-tight truncate">
                        {e.shortName}
                      </div>
                      <div className="text-[9.5px] text-slate-400 truncate">{e.snarkyTitle}</div>
                    </div>
                  </button>
                );
              }

              return (
                <div
                  key={eid}
                  className="rounded-xl overflow-hidden bg-[#070b12] border border-white/10 flex flex-col"
                >
                  <div
                    className="relative w-full overflow-hidden bg-slate-950 flex flex-col items-center justify-center p-2"
                    style={{ aspectRatio: '4 / 3' }}
                  >
                    <img
                      src={e.artImage}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      className="pointer-events-none absolute inset-0 w-full h-full object-cover blur-md brightness-[0.25] grayscale scale-110"
                    />
                    <div className="relative z-10 w-8 h-8 rounded-full bg-black/65 border border-white/15 flex items-center justify-center mb-1">
                      <Lock className="w-4 h-4 text-slate-400" />
                    </div>
                    <div className="relative z-10 text-[10px] font-black text-slate-200 text-center leading-tight">
                      未解鎖結局 {e.code} ???
                    </div>
                  </div>
                  <div className="p-2">
                    <p className="text-[9.5px] text-slate-400 leading-snug line-clamp-2">
                      {e.unlockHint}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 2-step manual memory reset control */}
          {onResetMemory && unlockedCount > 0 && (
            <div className="pt-2 border-t border-white/10 flex items-center justify-end gap-2">
              {confirmReset ? (
                <>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="px-2.5 py-1 rounded-lg bg-white/10 text-[10.5px] font-bold text-slate-300 cursor-pointer"
                  >
                    取消
                  </button>
                  <button
                    id="btn-confirm-reset-memory"
                    type="button"
                    onClick={() => {
                      playUiTap();
                      setConfirmReset(false);
                      onResetMemory();
                    }}
                    className="px-2.5 py-1 rounded-lg bg-red-600 text-[10.5px] font-black text-white cursor-pointer active:scale-95"
                  >
                    確定重設
                  </button>
                </>
              ) : (
                <button
                  id="btn-reset-memory"
                  type="button"
                  onClick={() => {
                    playUiTap();
                    setConfirmReset(true);
                  }}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10.5px] font-bold text-slate-400 hover:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="w-3 h-3" />
                  <span>重設紀錄</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="safe-pb h-3" />
      </div>

      {/* Unlocked Ending Detail & Replay Modal */}
      {modalEnding && (
        <div
          onClick={() => setModalEndingId(null)}
          className="fixed inset-0 z-[95] bg-black/78 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="anim-msg-pop w-full max-w-[360px] rounded-2xl overflow-hidden bg-[#0d1421] border-2 shadow-2xl"
            style={{ borderColor: `${modalEnding.color}aa` }}
          >
            <div
              className="relative w-full bg-slate-900 overflow-hidden"
              style={{ aspectRatio: '16 / 10' }}
            >
              <img
                src={modalEnding.artImage}
                alt={modalEnding.name}
                draggable={false}
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                onClick={() => setModalEndingId(null)}
                className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/70 border border-white/25 flex items-center justify-center text-white cursor-pointer"
                aria-label="關閉"
              >
                <X className="w-4 h-4" />
              </button>
              <span
                className="absolute bottom-2 left-2.5 px-2 py-0.5 rounded-full bg-black/78 border text-[10px] font-black"
                style={{ color: modalEnding.color, borderColor: `${modalEnding.color}88` }}
              >
                結局 {modalEnding.code}
              </span>
            </div>
            <div className="p-4 space-y-2.5">
              <div>
                <h3 className="text-[16px] font-black text-white">《{modalEnding.name}》</h3>
                <div className="text-[11.5px] font-bold text-amber-300 mt-0.5">
                  {modalEnding.snarkyTitle}
                </div>
              </div>
              {modalEnding.quote && (
                <p className="text-[12px] text-slate-200 leading-relaxed bg-white/5 border border-white/10 rounded-xl px-3 py-2">
                  {modalEnding.quote}
                </p>
              )}
              <div className="text-[11px] font-mono-num text-slate-400">
                歷史紀錄淨支出：
                <span className="text-white font-bold ml-1">
                  ${Math.round(collection[modalEnding.id]?.lastNetCost ?? 0).toLocaleString()}
                </span>
              </div>
              <div className="space-y-2 pt-1">
                {onWatchEnding && (
                  <button
                    id="btn-modal-watch-ending"
                    type="button"
                    onClick={() => {
                      const targetId = modalEnding.id;
                      playUiTap();
                      setModalEndingId(null);
                      onWatchEnding(targetId);
                    }}
                    className="w-full py-2.5 rounded-xl bg-amber-400 text-[#1c1002] font-black text-[12.5px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
                  >
                    <Film className="w-4 h-4" />
                    <span>重溫動態漫畫演出</span>
                  </button>
                )}
                <button
                  id="btn-modal-preview-card"
                  type="button"
                  onClick={() => {
                    playUiTap();
                    setPreviewEndingId(modalEnding.id);
                    setDownloaded(false);
                    setModalEndingId(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-white/10 border border-white/20 text-white font-bold text-[12px] flex items-center justify-center gap-1.5 active:scale-95 transition cursor-pointer"
                >
                  <Eye className="w-4 h-4" />
                  <span>切換預覽此結局戰報</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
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
