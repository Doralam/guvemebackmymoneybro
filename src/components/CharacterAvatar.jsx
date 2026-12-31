import React from 'react';
import { getDisplayChar } from '../data/characters';

export function CharacterAvatar({ charId, size = 34, yoyoRevealed = false, dimmed = false, className = '' }) {
  const c = getDisplayChar(charId, yoyoRevealed);
  const showUnknown = charId === 'yoyo' && !yoyoRevealed;

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center border ${
        dimmed ? 'grayscale opacity-45 border-slate-600' : 'border-white/20'
      } ${className}`}
      style={{
        width: size,
        height: size,
        background: showUnknown ? '#334155' : c.bg,
      }}
      title={c.fullLabel}
    >
      <svg viewBox="0 0 40 40" className="w-full h-full">
        {/* Background halo */}
        <circle cx="20" cy="20" r="19" fill={showUnknown ? '#1e293b' : c.bg} />
        <circle cx="20" cy="36" r="13" fill={showUnknown ? '#334155' : c.color} opacity="0.28" />

        {showUnknown ? (
          <>
            <circle cx="20" cy="15" r="6" fill="#64748b" />
            <path d="M10 34 C10 26 30 26 30 34" fill="#64748b" />
            <text x="20" y="21" textAnchor="middle" fill="#e2e8f0" fontSize="13" fontWeight="900">
              ?
            </text>
          </>
        ) : (
          <>
            {/* Hair / Silhouette by character */}
            {charId === 'bianca' && (
              <>
                <path d="M9 17 C9 8 31 8 31 17 L32 31 L8 31 Z" fill="#831843" />
                <polygon points="15,10 18,4 20,8 22,4 25,10" fill="#fbbf24" />
              </>
            )}
            {charId === 'ceci' && (
              <path d="M10 16 C10 7 30 7 30 16 L31 28 L9 28 Z" fill="#14532d" />
            )}
            {charId === 'queena' && (
              <path d="M8 18 C8 7 32 7 32 18 L33 32 L7 32 Z" fill="#92400e" />
            )}
            {charId === 'yoyo' && (
              <>
                <path d="M10 17 C10 8 30 8 30 17 L31 29 L9 29 Z" fill="#9d174d" />
                <circle cx="27" cy="11" r="3" fill="#f9a8d4" />
              </>
            )}
            {charId === 'hayden' && (
              <path d="M11 16 C11 8 29 8 29 14 L29 17 L11 17 Z" fill="#1e293b" />
            )}
            {charId === 'jayden' && (
              <>
                <path d="M10 15 Q20 6 30 15 L32 15 L10 15 Z" fill="#c2410c" />
                <rect x="9" y="13" width="24" height="3" rx="1.5" fill="#fb923c" />
              </>
            )}
            {charId === 'bosco' && (
              <path d="M11 16 C11 9 29 9 29 16 Z" fill="#0f172a" />
            )}
            {charId === 'you' && (
              <path d="M11 16 C11 8 29 8 29 16 Z" fill="#065f46" />
            )}

            {/* Face */}
            <circle cx="20" cy="19" r="7.5" fill="#fde6d2" />

            {/* Flushed cheeks for Bosco & Queena */}
            {(charId === 'bosco' || charId === 'queena') && (
              <>
                <circle cx="15.5" cy="21" r="1.7" fill="#fb7185" opacity="0.65" />
                <circle cx="24.5" cy="21" r="1.7" fill="#fb7185" opacity="0.65" />
              </>
            )}

            {/* Eyes */}
            {charId === 'bosco' ? (
              <>
                <line x1="15.5" y1="18.5" x2="18.5" y2="18.5" stroke="#1e293b" strokeWidth="1.4" strokeLinecap="round" />
                <line x1="21.5" y1="18.5" x2="24.5" y2="18.5" stroke="#1e293b" strokeWidth="1.4" strokeLinecap="round" />
              </>
            ) : charId === 'ceci' ? (
              <>
                <circle cx="17" cy="18.5" r="1.1" fill="#1e293b" />
                <circle cx="23" cy="18.5" r="1.1" fill="#1e293b" />
                <path d="M16 16.5 L18.5 17.2 M24 16.5 L21.5 17.2" stroke="#14532d" strokeWidth="0.9" />
              </>
            ) : (
              <>
                <circle cx="17" cy="18.5" r="1.15" fill="#1e293b" />
                <circle cx="23" cy="18.5" r="1.15" fill="#1e293b" />
              </>
            )}

            {/* Mouth */}
            {charId === 'hayden' ? (
              <path d="M17 22.8 Q20 24.4 23.5 22.2" stroke="#1e293b" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            ) : charId === 'bianca' || charId === 'yoyo' ? (
              <path d="M17.2 22.4 Q20 24.8 22.8 22.4" stroke="#be185d" strokeWidth="1.2" fill="none" strokeLinecap="round" />
            ) : charId === 'you' ? (
              <path d="M17 23 L23 23" stroke="#065f46" strokeWidth="1.2" strokeLinecap="round" />
            ) : (
              <path d="M17.5 22.5 Q20 23.8 22.5 22.5" stroke="#1e293b" strokeWidth="1.1" fill="none" strokeLinecap="round" />
            )}

            {/* Shoulders / outfit */}
            <path d="M9 36 C9 28 31 28 31 36 Z" fill={c.color} />

            {/* Hayden tie */}
            {charId === 'hayden' && <polygon points="20,28 18.2,35 21.8,35" fill="#1e3a8a" />}
          </>
        )}
      </svg>

      {/* Tiny corner badge for active character distinction */}
      {!showUnknown && size >= 30 && (
        <span className="absolute -bottom-0.5 -right-0.5 text-[9px] leading-none bg-[#0b141a]/90 rounded-full px-0.5 py-0.5">
          {c.emoji}
        </span>
      )}
    </div>
  );
}

// Procedural SVG evidence photos (zero external image files)
export function EvidencePhoto({ type }) {
  if (type === 'wagyu_zoom') {
    return (
      <div className="relative w-full rounded-lg overflow-hidden border border-white/10 bg-[#1a1410] mb-1.5">
        <svg viewBox="0 0 260 150" className="w-full h-auto block">
          {/* Pixelated zoomed tabletop background */}
          <defs>
            <pattern id="pxGrid" width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="12" height="12" fill="#2b211a" />
              <rect width="6" height="6" fill="#35281f" opacity="0.55" />
            </pattern>
          </defs>
          <rect width="260" height="150" fill="url(#pxGrid)" />
          {/* Blurry ceramic bowl edge */}
          <ellipse cx="122" cy="86" rx="92" ry="52" fill="#e7e5e4" opacity="0.88" />
          <ellipse cx="122" cy="84" rx="74" ry="38" fill="#5c2d1b" opacity="0.72" />
          {/* Marbled A5 Wagyu slice sticking on bowl rim */}
          <g transform="translate(88, 48) rotate(-14)">
            <rect x="0" y="0" width="76" height="44" rx="12" fill="#b91c1c" />
            <path d="M8 8 Q28 18 52 10 M10 24 Q34 16 68 28 M18 36 Q42 30 62 38" stroke="#fecaca" strokeWidth="3.5" fill="none" strokeLinecap="round" opacity="0.85" />
            <rect x="4" y="4" width="12" height="10" fill="#dc2626" opacity="0.6" />
            <rect x="42" y="18" width="14" height="10" fill="#fca5a5" opacity="0.45" />
          </g>
          {/* Red zoom highlight circle */}
          <circle cx="128" cy="70" r="46" stroke="#ef4444" strokeWidth="3" strokeDasharray="6 4" fill="none" />
          {/* Sake glass corner */}
          <rect x="206" y="42" width="32" height="58" rx="4" fill="rgba(226,232,240,0.45)" stroke="#f8fafc" strokeWidth="1.5" />
          <rect x="208" y="66" width="28" height="32" fill="rgba(254,240,138,0.55)" />
          {/* Grainy zoom HUD tag */}
          <rect x="8" y="8" width="96" height="20" rx="4" fill="rgba(0,0,0,0.72)" />
          <text x="16" y="22" fill="#fca5a5" fontSize="10" fontWeight="800" fontFamily="monospace">
            ZOOM 8.4× 起格
          </text>
          <text x="12" y="140" fill="#fef08a" fontSize="10" fontWeight="700">
            ← 鐵證：A5 和牛＋半杯十四代
          </text>
        </svg>
      </div>
    );
  }

  if (type === 'vip_selfie') {
    return (
      <div className="relative w-full rounded-lg overflow-hidden border border-amber-300/20 bg-[#1e110c] mb-1.5">
        <svg viewBox="0 0 260 150" className="w-full h-auto block">
          <defs>
            <radialGradient id="vipGlow" cx="50%" cy="22%" r="65%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.45" />
              <stop offset="60%" stopColor="#7c2d12" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#1c100d" stopOpacity="1" />
            </radialGradient>
            <linearGradient id="tableGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#451a03" />
              <stop offset="100%" stopColor="#1c0d07" />
            </linearGradient>
          </defs>
          <rect width="260" height="150" fill="url(#vipGlow)" />
          {/* Warm chandelier bokeh */}
          <circle cx="48" cy="24" r="14" fill="#fde68a" opacity="0.24" />
          <circle cx="132" cy="18" r="22" fill="#fbbf24" opacity="0.26" />
          <circle cx="212" cy="28" r="16" fill="#fed7aa" opacity="0.2" />
          <circle cx="88" cy="36" r="6" fill="#fef08a" opacity="0.45" />
          <circle cx="176" cy="32" r="7" fill="#fef08a" opacity="0.38" />
          {/* Happy silhouettes raising glasses */}
          <g opacity="0.88">
            <circle cx="54" cy="70" r="12" fill="#f9a8d4" />
            <circle cx="96" cy="64" r="13" fill="#4ade80" />
            <circle cx="130" cy="58" r="14" fill="#f472b6" />
            <circle cx="166" cy="65" r="13" fill="#f59e0b" />
            <circle cx="206" cy="72" r="12" fill="#60a5fa" />
            <path d="M36 105 C36 86 72 86 72 105 Z" fill="#9d174d" />
            <path d="M76 105 C76 82 116 82 116 105 Z" fill="#166534" />
            <path d="M108 105 C108 78 152 78 152 105 Z" fill="#be185d" />
            <path d="M148 105 C148 82 184 82 184 105 Z" fill="#b45309" />
            <path d="M188 105 C188 86 224 86 224 105 Z" fill="#1d4ed8" />
          </g>
          {/* Clinking champagne glasses */}
          <g transform="translate(115, 28) rotate(-14)">
            <rect x="0" y="0" width="9" height="18" rx="2" fill="#fef08a" opacity="0.92" />
            <line x1="4.5" y1="18" x2="4.5" y2="28" stroke="#fef08a" strokeWidth="1.5" />
          </g>
          <g transform="translate(136, 26) rotate(14)">
            <rect x="0" y="0" width="9" height="18" rx="2" fill="#fef08a" opacity="0.92" />
            <line x1="4.5" y1="18" x2="4.5" y2="28" stroke="#fef08a" strokeWidth="1.5" />
          </g>
          <text x="130" y="24" textAnchor="middle" fill="#fff7ed" fontSize="11" fontWeight="900">
            ✨
          </text>
          {/* VIP Hotpot tabletop */}
          <rect x="0" y="102" width="260" height="48" fill="url(#tableGrad)" />
          <ellipse cx="130" cy="118" rx="54" ry="18" fill="#d6d3d1" stroke="#a8a29e" strokeWidth="2.5" />
          <ellipse cx="130" cy="117" rx="46" ry="13" fill="#b91c1c" />
          <ellipse cx="130" cy="117" rx="42" ry="10" fill="#ea580c" opacity="0.7" />
          {/* Steam wisps */}
          <path d="M112 104 Q106 94 114 86" stroke="#fff" strokeWidth="1.8" fill="none" opacity="0.45" strokeLinecap="round" />
          <path d="M134 102 Q140 91 132 82" stroke="#fff" strokeWidth="1.8" fill="none" opacity="0.4" strokeLinecap="round" />
          <rect x="8" y="8" width="112" height="19" rx="5" fill="rgba(0,0,0,0.58)" />
          <text x="15" y="21" fill="#fde68a" fontSize="9.5" fontWeight="800" fontFamily="monospace">
            滾得奢 VIP · 22:45
          </text>
          <text x="252" y="141" textAnchor="end" fill="#fed7aa" fontSize="9.5" fontWeight="700">
            Big Girl Promo 🥂
          </text>
        </svg>
      </div>
    );
  }

  if (type === 'receipt_thumb') {
    return (
      <div className="relative w-full rounded-lg overflow-hidden border border-white/15 bg-[#0f172a] mb-1.5">
        <svg viewBox="0 0 260 128" className="w-full h-auto block">
          <rect width="260" height="128" fill="#1e293b" />
          <g transform="translate(36, 10)">
            <path
              d="M0,4 L6,0 L12,4 L18,0 L24,4 L30,0 L36,4 L42,0 L48,4 L54,0 L60,4 L66,0 L72,4 L78,0 L84,4 L90,0 L96,4 L102,0 L108,4 L114,0 L120,4 L126,0 L132,4 L138,0 L144,4 L150,0 L156,4 L162,0 L168,4 L174,0 L180,4 L188,4 L188,108 L0,108 Z"
              fill="#faf7f0"
            />
            <text x="94" y="24" textAnchor="middle" fill="#1c1917" fontSize="11.5" fontWeight="900">
              滾得奢 PRIVATE HOTPOT
            </text>
            <text x="94" y="37" textAnchor="middle" fill="#78716c" fontSize="7.5" fontFamily="monospace">
              CWB VIP · 23:18 · CARD *8821
            </text>
            <line x1="16" y1="45" x2="172" y2="45" stroke="#a8a29e" strokeWidth="1" strokeDasharray="3 3" />
            <text x="18" y="60" fill="#44403c" fontSize="8" fontFamily="monospace">
              菜式+酒水 ($6,700) +10%
            </text>
            <text x="18" y="72" fill="#44403c" fontSize="8" fontFamily="monospace">
              開瓶/切餅/打包 ($630)
            </text>
            <line x1="16" y1="80" x2="172" y2="80" stroke="#78716c" strokeWidth="1" />
            <text x="18" y="96" fill="#dc2626" fontSize="11" fontWeight="900" fontFamily="monospace">
              TOTAL: HK$8,000.00
            </text>
            <rect x="134" y="84" width="38" height="16" rx="3" fill="#065f46" />
            <text x="153" y="95" textAnchor="middle" fill="#ecfdf5" fontSize="7.5" fontWeight="900">
              $1K/人
            </text>
          </g>
          <rect x="8" y="8" width="66" height="17" rx="4" fill="rgba(0,0,0,0.68)" />
          <text x="13" y="20" fill="#a7f3d0" fontSize="8.5" fontWeight="800" fontFamily="monospace">
            收據.jpg
          </text>
        </svg>
      </div>
    );
  }

  // Blurry Bosco iPhone calculator photo
  return (
    <div className="relative w-full rounded-lg overflow-hidden border border-white/10 bg-[#09090b] mb-1.5">
      <svg viewBox="0 0 260 150" className="w-full h-auto block">
        <rect width="260" height="150" fill="#0f172a" />
        <g transform="rotate(-7 130 75) translate(54, 14)">
          <rect x="0" y="0" width="152" height="122" rx="14" fill="#18181b" stroke="#3f3f46" strokeWidth="2" />
          <rect x="12" y="14" width="128" height="32" rx="6" fill="#09090b" />
          <text x="132" y="38" textAnchor="end" fill="#f87171" fontSize="18" fontWeight="800" fontFamily="monospace">
            1000+180=?
          </text>
          {/* Fake blurry calculator dots */}
          {[0, 1, 2, 3].map((row) =>
            [0, 1, 2, 3].map((col) => (
              <circle
                key={`${row}-${col}`}
                cx={26 + col * 33}
                cy={62 + row * 17}
                r="6.5"
                fill={col === 3 ? '#f97316' : '#3f3f46'}
                opacity="0.85"
              />
            ))
          )}
        </g>
        <rect x="8" y="8" width="108" height="20" rx="4" fill="rgba(220,38,38,0.85)" />
        <text x="15" y="22" fill="#fff" fontSize="10" fontWeight="800" fontFamily="monospace">
          手震對唔到焦 📸
        </text>
      </svg>
    </div>
  );
}
