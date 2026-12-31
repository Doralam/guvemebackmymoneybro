import React from 'react';
import { getDisplayChar } from '../data/characters';

export function CharacterAvatar({ charId, size = 34, yoyoRevealed = false, dimmed = false, className = '' }) {
  const c = getDisplayChar(charId, yoyoRevealed);
  const showUnknown = charId === 'yoyo' && !yoyoRevealed;
  const hasPhoto = !showUnknown && Boolean(c.avatarImg);

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 flex items-center justify-center border ${
        dimmed ? 'grayscale opacity-45 border-slate-600' : 'border-white/25 shadow-sm'
      } ${className}`}
      style={{
        width: size,
        height: size,
        background: showUnknown
          ? '#334155'
          : hasPhoto
            ? `radial-gradient(circle at 50% 30%, ${c.color}55 0%, ${c.bg} 100%)`
            : `linear-gradient(135deg, ${c.color} 0%, ${c.bg} 100%)`,
      }}
      title={c.fullLabel}
    >
      {hasPhoto ? (
        <img
          src={c.avatarImg}
          alt={c.name}
          draggable={false}
          className="w-full h-full object-cover select-none pointer-events-none"
          style={{
            objectPosition: c.avatarPos || '50% 20%',
            transform: `scale(${c.avatarScale || 1.4})`,
            transformOrigin: c.avatarOrigin || '50% 22%',
          }}
        />
      ) : showUnknown ? (
        <span className="font-black text-slate-200" style={{ fontSize: Math.max(11, size * 0.45) }}>
          ?
        </span>
      ) : (
        <span className="font-black text-white drop-shadow" style={{ fontSize: Math.max(11, size * 0.42) }}>
          你
        </span>
      )}

      {/* Tiny corner badge for active character distinction */}
      {!showUnknown && size >= 32 && (
        <span className="absolute -bottom-0.5 -right-0.5 text-[9px] leading-none bg-[#0b141a]/90 rounded-full px-0.5 py-0.5 border border-white/10">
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
      <div className="relative w-full h-[146px] rounded-lg overflow-hidden border border-amber-300/25 bg-[#1e110c] mb-1.5">
        <img
          src="/assets/intro/bg_vip_room.webp"
          alt="滾得奢 VIP 房實景"
          draggable={false}
          className="w-full h-full object-cover object-center"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
        <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/65 backdrop-blur-sm text-[9.5px] font-extrabold font-mono-num text-amber-200 border border-amber-300/25">
          滾得奢 VIP · 22:45
        </div>
        <div className="absolute bottom-1.5 right-2 text-[10px] font-bold text-amber-100 drop-shadow">
          Big Girl Promo 🥂
        </div>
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
