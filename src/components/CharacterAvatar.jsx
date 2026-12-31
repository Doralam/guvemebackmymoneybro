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
