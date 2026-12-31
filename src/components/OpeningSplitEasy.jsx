import React from 'react';
import { Sparkles, Trophy, Volume2, VolumeX } from 'lucide-react';

export default function OpeningSplitEasy({
  onStart,
  shattering = false,
  unlockedCount = 0,
  onOpenGallery,
  muted = false,
  onToggleMute,
}) {
  return (
    <div
      className={`flex-1 flex flex-col justify-between bg-[#f7f5f0] text-[#2c2a26] px-7 py-8 relative overflow-hidden ${
        shattering ? 'anim-shatter' : ''
      }`}
    >
      {/* Top minimal header */}
      <div className="flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-[#2c2a26] text-[#f7f5f0] flex items-center justify-center text-xs font-bold">
            SE
          </div>
          <span className="text-[13px] font-semibold tracking-wider text-[#5f5a51]">
            SplitEasy — 優雅拆數
          </span>
        </div>
        <button
          id="opening-mute-btn"
          type="button"
          onClick={onToggleMute}
          className="p-2 rounded-full text-[#7a7469] hover:bg-black/5 active:scale-95 transition"
          aria-label={muted ? '開啟音效' : '靜音'}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>
      </div>

      {/* Main Muji-style card */}
      <div className="flex flex-col items-center text-center my-auto py-6">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.18em] uppercase text-[#8a8376] mb-5">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Effortless Dining Split</span>
        </div>

        <p className="text-sm text-[#6b655a] mb-1">銅鑼灣高空 VIP 私房火鍋</p>
        <h1 className="text-2xl font-bold tracking-tight text-[#23211d] mb-6">
          「滾得奢」慶生晚餐
        </h1>

        <div className="w-full rounded-3xl bg-white/85 border border-[#e6e0d4] shadow-[0_14px_40px_rgba(44,42,38,0.06)] px-6 py-7 mb-7">
          <div className="text-[11px] font-semibold tracking-[0.15em] text-[#9b9384] uppercase mb-2">
            Total Paid By You
          </div>
          <div className="font-mono-num text-[44px] leading-none font-bold tracking-tight text-[#1e1c18] mb-5">
            $8,000<span className="text-2xl text-[#8d8576]">.00</span>
          </div>

          <div className="border-t border-dashed border-[#dfd8ca] pt-4 space-y-2 text-[12px] text-[#6d665a]">
            <div className="flex justify-between">
              <span>應計加一菜式＋酒水</span>
              <span className="font-mono-num font-medium">$6,700.00</span>
            </div>
            <div className="flex justify-between">
              <span>10% 服務費（加一）</span>
              <span className="font-mono-num font-medium">$670.00</span>
            </div>
            <div className="flex justify-between">
              <span>免加一（開瓶・切餅・打包）</span>
              <span className="font-mono-num font-medium">$630.00</span>
            </div>
          </div>
        </div>

        <p className="text-[12px] text-[#8a8376] mb-4 leading-relaxed">
          今晚 8 位好朋友食完埋單，世界和平、體面公平。
          <br />
          只需輕輕一撳，即刻優雅完成 AA 制。
        </p>

        <button
          id="btn-split-easy"
          type="button"
          onClick={onStart}
          className="w-full py-4 px-5 rounded-2xl bg-[#2c2a26] text-[#faf8f4] text-[15px] font-bold tracking-wide shadow-[0_10px_24px_rgba(44,42,38,0.22)] active:scale-[0.97] hover:bg-[#1f1e1b] transition cursor-pointer"
        >
          【優雅平分 8 份：每人 $1,000.00】
        </button>
      </div>

      {/* Bottom footer / gallery entry */}
      <div className="flex flex-col items-center gap-2 pb-1">
        {unlockedCount > 0 ? (
          <button
            id="btn-open-gallery"
            type="button"
            onClick={onOpenGallery}
            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full border border-[#d6cec0] text-[12px] font-semibold text-[#5f5a51] bg-white/70 active:scale-95 transition cursor-pointer"
          >
            <Trophy className="w-3.5 h-3.5 text-amber-600" />
            <span>已收集結局：{unlockedCount} / 6</span>
          </button>
        ) : (
          <div className="text-[11px] text-[#a59d8e]">
            建議開啟聲音 · 純前端零伺服器
          </div>
        )}
      </div>
    </div>
  );
}
