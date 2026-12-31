import React from 'react';

export default function PhoneFrame({
  children,
  chill = 0,
  isOpening = false,
  shaking = false,
  hardShake = false,
  cracked = false,
  muted = false,
}) {
  // Interpolate background smoothly from dark WhatsApp charcoal (#0B141A) -> oppressive deep blue (#030816)
  const bgStyle = isOpening
    ? { background: '#090b10' }
    : chill >= 80
      ? { background: 'linear-gradient(180deg, #040919 0%, #060b1d 55%, #02050d 100%)' }
      : chill >= 50
        ? { background: 'linear-gradient(180deg, #07101f 0%, #091322 55%, #060c18 100%)' }
        : { background: 'linear-gradient(180deg, #0b141a 0%, #0b141a 100%)' };

  const vignetteOpacity = isOpening ? 0 : Math.min(0.75, Math.max(0, (chill - 30) / 85));

  return (
    <div className="min-h-[100dvh] h-[100dvh] w-full flex items-center justify-center bg-[#04060a] sm:p-4 overflow-hidden">
      {/* Subtle desktop side label */}
      <div className="hidden lg:flex flex-col mr-10 max-w-[230px] text-slate-400 select-none">
        <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-emerald-400/80 mb-2">
          Mobile-First Narrative
        </span>
        <h2 className="text-xl font-black text-slate-100 leading-snug mb-2">
          $8,000 地獄 AA 制
        </h2>
        <p className="text-xs leading-relaxed text-slate-400 mb-4">
          銅鑼灣「滾得奢」VIP 房修羅場。
          <br />
          手機直屏體驗最佳，支援音效與震動。
        </p>
        <div className="text-[11px] text-slate-500 flex items-center gap-2">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500" />
          <span>{muted ? '音效已靜音' : 'Web Audio 已就緒'}</span>
        </div>
      </div>

      {/* Realistic iPhone frame on desktop, full viewport on mobile */}
      <div
        className={`relative w-full h-[100dvh] sm:h-[min(860px,95dvh)] max-w-[430px] sm:rounded-[44px] sm:border-[8px] sm:border-[#20242c] sm:shadow-[0_28px_80px_rgba(0,0,0,0.85),inset_0_0_0_1px_rgba(255,255,255,0.08)] overflow-hidden flex flex-col transition-colors duration-700 ${
          hardShake ? 'anim-shake-hard' : shaking ? 'anim-shake-light' : ''
        }`}
        style={bgStyle}
      >
        {/* Subtle desktop top speaker notch */}
        <div className="hidden sm:block pointer-events-none absolute top-1.5 left-1/2 -translate-x-1/2 w-[108px] h-[22px] bg-[#0b0e14] rounded-full z-[90] border border-white/5" />

        {/* Dynamic chill blue/red oppressive vignette */}
        {!isOpening && vignetteOpacity > 0 && (
          <div
            className={`pointer-events-none absolute inset-0 z-[70] transition-opacity duration-700 ${
              chill >= 70 ? 'anim-heartbeat' : ''
            }`}
            style={{
              opacity: vignetteOpacity,
              background:
                chill >= 80
                  ? 'radial-gradient(circle at 50% 45%, transparent 38%, rgba(30, 58, 138, 0.36) 76%, rgba(127, 29, 29, 0.58) 100%)'
                  : 'radial-gradient(circle at 50% 45%, transparent 45%, rgba(15, 23, 42, 0.52) 100%)',
            }}
          />
        )}

        {/* Cracked glass SVG overlay (zero external images) */}
        {cracked && (
          <svg
            viewBox="0 0 430 860"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 w-full h-full z-[85] opacity-90"
          >
            <g stroke="rgba(255,255,255,0.72)" strokeWidth="1.6" fill="none">
              <path d="M210 380 L145 250 L95 110 L40 0" />
              <path d="M210 380 L285 260 L370 155 L430 70" />
              <path d="M210 380 L110 420 L15 470" />
              <path d="M210 380 L310 435 L430 510" />
              <path d="M210 380 L185 520 L125 690 L95 860" />
              <path d="M210 380 L265 510 L345 660 L405 860" />
              <path d="M145 250 L218 228 L285 260" strokeWidth="1" opacity="0.65" />
              <path d="M185 520 L235 495 L265 510" strokeWidth="1" opacity="0.65" />
              <path d="M110 420 L175 450 L185 520" strokeWidth="0.9" opacity="0.55" />
              <path d="M285 260 L292 340 L310 435" strokeWidth="0.9" opacity="0.55" />
            </g>
            <circle cx="210" cy="380" r="14" fill="rgba(255,255,255,0.14)" />
          </svg>
        )}

        {children}
      </div>
    </div>
  );
}
