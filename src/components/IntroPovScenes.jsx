import React from 'react';
import { CheckCircle2, ChevronUp, CreditCard, Wifi } from 'lucide-react';

// Shared coordinate map for the 6 seated friends along the curved far edge of the round table
const SEATS = [
  { id: 'hayden', cx: 68, cy: 368, chairW: 54, chairH: 96, chairColor: '#3f121d' },
  { id: 'ceci', cx: 126, cy: 348, chairW: 52, chairH: 94, chairColor: '#481421' },
  { id: 'queena', cx: 184, cy: 336, chairW: 52, chairH: 94, chairColor: '#4f1624' },
  { id: 'bianca', cx: 246, cy: 336, chairW: 54, chairH: 98, chairColor: '#571929' },
  { id: 'jayden', cx: 304, cy: 348, chairW: 52, chairH: 94, chairColor: '#481421' },
  { id: 'yoyo', cx: 358, cy: 368, chairW: 50, chairH: 92, chairColor: '#3f121d' },
];

// ==================== 1. FAR BACKGROUND + MIDGROUND ROOM + EMPTY CHAIRS ====================
export function VipRoomBackdrop() {
  return (
    <svg
      viewBox="0 0 430 860"
      preserveAspectRatio="xMidYMid slice"
      className="absolute inset-0 w-full h-full pointer-events-none"
    >
      <defs>
        <linearGradient id="skyNight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#070a18" />
          <stop offset="48%" stopColor="#171128" />
          <stop offset="100%" stopColor="#26131c" />
        </linearGradient>
        <radialGradient id="chandelierGlow" cx="50%" cy="16%" r="58%">
          <stop offset="0%" stopColor="#fde68a" stopOpacity="0.48" />
          <stop offset="32%" stopColor="#d97706" stopOpacity="0.2" />
          <stop offset="72%" stopColor="#7c2d12" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="doorSpill" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
          <stop offset="65%" stopColor="#f59e0b" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#fde68a" stopOpacity="0.42" />
        </linearGradient>
        <linearGradient id="woodPanel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#22110e" />
          <stop offset="100%" stopColor="#100706" />
        </linearGradient>
        <linearGradient id="boothGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4c1122" />
          <stop offset="100%" stopColor="#21060e" />
        </linearGradient>
        <filter id="softBlur">
          <feGaussianBlur stdDeviation="5" />
        </filter>
        <filter id="midBlur">
          <feGaussianBlur stdDeviation="2.5" />
        </filter>
      </defs>

      {/* Ceiling & dark room base */}
      <rect width="430" height="860" fill="#11080a" />

      {/* High-floor CWB panoramic window */}
      <rect x="26" y="88" width="342" height="275" rx="6" fill="url(#skyNight)" stroke="#4d331d" strokeWidth="4" />

      {/* Distant HK skyscrapers silhouette */}
      <g fill="#0c0e1c" opacity="0.92">
        <rect x="34" y="180" width="42" height="180" />
        <rect x="78" y="138" width="38" height="222" />
        <rect x="120" y="205" width="46" height="155" />
        <rect x="170" y="122" width="54" height="238" />
        <rect x="228" y="168" width="44" height="192" />
        <rect x="276" y="142" width="52" height="218" />
        <rect x="330" y="190" width="34" height="170" />
      </g>

      {/* Tiny warm & cyan HK office window dots */}
      <g fill="#fde68a" opacity="0.55">
        {Array.from({ length: 24 }).map((_, i) => (
          <rect
            key={`wy-${i}`}
            x={44 + ((i * 47) % 306)}
            y={145 + ((i * 31) % 155)}
            width={i % 3 === 0 ? 5 : 3}
            height="3"
            rx="0.5"
          />
        ))}
      </g>
      <g fill="#38bdf8" opacity="0.45">
        {Array.from({ length: 14 }).map((_, i) => (
          <rect
            key={`wc-${i}`}
            x={52 + ((i * 59) % 290)}
            y={155 + ((i * 43) % 140)}
            width="4"
            height="2.5"
          />
        ))}
      </g>

      {/* Wong Kar-wai neon bokeh circles drifting outside glass */}
      <g filter="url(#softBlur)" className="anim-bokeh-drift">
        <circle cx="72" cy="212" r="22" fill="#ec4899" opacity="0.52" />
        <circle cx="128" cy="176" r="16" fill="#f59e0b" opacity="0.62" />
        <circle cx="176" cy="236" r="26" fill="#06b6d4" opacity="0.42" />
        <circle cx="242" cy="198" r="20" fill="#fbbf24" opacity="0.55" />
        <circle cx="298" cy="242" r="24" fill="#ef4444" opacity="0.45" />
        <circle cx="336" cy="178" r="15" fill="#10b981" opacity="0.42" />
      </g>
      <g filter="url(#midBlur)">
        <circle cx="98" cy="264" r="9" fill="#fde047" opacity="0.65" />
        <circle cx="212" cy="272" r="11" fill="#f472b6" opacity="0.58" />
        <circle cx="268" cy="256" r="8" fill="#67e8f9" opacity="0.6" />
        <circle cx="318" cy="286" r="10" fill="#fb923c" opacity="0.55" />
      </g>

      {/* Window brass mullions & velvet side drapes */}
      <line x1="140" y1="88" x2="140" y2="363" stroke="#5b3b20" strokeWidth="4" />
      <line x1="254" y1="88" x2="254" y2="363" stroke="#5b3b20" strokeWidth="4" />
      <line x1="26" y1="220" x2="368" y2="220" stroke="#5b3b20" strokeWidth="2.5" opacity="0.7" />
      <path d="M0 80 L48 80 L38 380 L0 390 Z" fill="#2b0913" opacity="0.92" />

      {/* Ajar VIP room doorway on far right spilling warm hallway light */}
      <rect x="368" y="88" width="62" height="390" fill="url(#woodPanel)" />
      <rect x="378" y="138" width="52" height="330" fill="#1e0d08" stroke="#6c4928" strokeWidth="2.5" />
      <rect x="382" y="142" width="48" height="322" fill="url(#doorSpill)" />
      <rect x="385" y="144" width="12" height="318" fill="#fde68a" opacity="0.28" />
      <circle cx="394" cy="306" r="3" fill="#d97706" />
      {/* Tiny "EXIT" jade glow sign above door */}
      <rect x="386" y="116" width="30" height="12" rx="2" fill="#064e3b" stroke="#34d399" strokeWidth="0.8" />
      <text x="401" y="125" textAnchor="middle" fill="#a7f3d0" fontSize="6.5" fontWeight="800" fontFamily="monospace">
        EXIT
      </text>

      {/* Ribbed walnut side wall & ceiling trim */}
      <rect x="0" y="0" width="430" height="88" fill="#190c0b" />
      <line x1="0" y1="88" x2="430" y2="88" stroke="#926232" strokeWidth="2" opacity="0.75" />
      <rect x="0" y="363" width="372" height="145" fill="url(#woodPanel)" />
      {[42, 86, 130, 174, 218, 262, 306, 350].map((lx) => (
        <line key={lx} x1={lx} y1="364" x2={lx} y2="500" stroke="#3d1e15" strokeWidth="1.2" opacity="0.55" />
      ))}

      {/* Art Deco brass chandelier casting warm cone */}
      <polygon points="215,62 65,470 365,470" fill="url(#chandelierGlow)" />
      <line x1="215" y1="0" x2="215" y2="48" stroke="#b4833e" strokeWidth="2.5" />
      <ellipse cx="215" cy="52" rx="54" ry="9" fill="#3a2310" stroke="#d4a359" strokeWidth="1.8" />
      {[-38, -18, 0, 18, 38].map((dx) => (
        <g key={dx}>
          <circle cx={215 + dx} cy={56} r="4.5" fill="#fef3c7" />
          <circle cx={215 + dx} cy={56} r="10" fill="#fbbf24" opacity="0.28" />
        </g>
      ))}

      {/* Curved burgundy velvet VIP booth behind chairs */}
      <path d="M18 398 Q215 312 378 398 L378 510 L18 510 Z" fill="url(#boothGrad)" opacity="0.88" />
      <path d="M18 398 Q215 312 378 398" stroke="#854d0e" strokeWidth="2" fill="none" opacity="0.6" />

      {/* 6 Empty velvet dining chair backs (visible after friends stand up & flee!) */}
      {SEATS.map((s) => (
        <g key={s.id} transform={`translate(${s.cx - s.chairW / 2}, ${s.cy + 14})`}>
          <rect
            x="0"
            y="0"
            width={s.chairW}
            height={s.chairH}
            rx="16"
            fill={s.chairColor}
            stroke="#926232"
            strokeWidth="1.4"
            opacity="0.96"
          />
          <rect
            x="6"
            y="8"
            width={s.chairW - 12}
            height={s.chairH - 28}
            rx="11"
            fill="#2b0b14"
            opacity="0.52"
          />
        </g>
      ))}
    </svg>
  );
}

// ==================== 2. SIX SEATED FRIENDS (HALF-BODY MANGA/RIM-LIT PORTRAITS) ====================
function FriendPortrait({ charId, exiting }) {
  const skin = '#f5d2b8';
  const rim = '#fcd34d';

  return (
    <g>
      {charId === 'hayden' && (
        <>
          <path d="M16 128 C16 80 72 80 72 128 Z" fill="#1e293b" stroke={rim} strokeWidth="1" strokeOpacity="0.45" />
          <polygon points="44,82 38,128 50,128" fill="#0f172a" />
          <polygon points="44,82 41,94 47,94" fill="#cbd5e1" />
          <circle cx="44" cy="54" r="20" fill={skin} stroke={rim} strokeWidth="0.9" strokeOpacity="0.55" />
          <path d="M23 50 C24 27 65 26 65 50 C59 38 35 37 23 50 Z" fill="#0f172a" />
          <circle cx="37" cy="55" r="2.2" fill="#0f172a" />
          <circle cx="51" cy="55" r="2.2" fill="#0f172a" />
          <path d="M38 64 Q45 67 51 62" stroke="#1e293b" strokeWidth="1.8" fill="none" strokeLinecap="round" />
          {exiting && (
            <g transform="translate(56, 46) rotate(16)">
              <rect x="0" y="0" width="9" height="17" rx="2" fill="#0f172a" stroke="#38bdf8" strokeWidth="1" />
            </g>
          )}
        </>
      )}

      {charId === 'ceci' && (
        <>
          <path d="M18 128 C18 82 70 82 70 128 Z" fill="#15803d" stroke={rim} strokeWidth="1" strokeOpacity="0.5" />
          <path d="M21 56 C21 26 67 26 67 56 L68 78 L20 78 Z" fill="#14532d" />
          <circle cx="44" cy="54" r="19" fill={skin} stroke={rim} strokeWidth="0.9" strokeOpacity="0.55" />
          <path d="M25 50 C28 32 60 32 63 50 L62 42 L26 42 Z" fill="#052e16" />
          <circle cx="37.5" cy="54" r="2.1" fill="#0f172a" />
          <circle cx="50.5" cy="54" r="2.1" fill="#0f172a" />
          <path d="M38 63 Q44 65.5 50 62" stroke="#7c2d12" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <path d="M33 49 L40 51 M55 49 L48 51" stroke="#052e16" strokeWidth="1.4" />
        </>
      )}

      {charId === 'queena' && (
        <>
          <path d="M18 128 C18 82 70 82 70 128 Z" fill="#b45309" stroke={rim} strokeWidth="1" strokeOpacity="0.5" />
          <path d="M18 62 C18 24 70 24 70 62 L73 92 L15 92 Z" fill="#451a03" />
          <circle cx="44" cy="54" r="19" fill={skin} stroke={rim} strokeWidth="0.9" strokeOpacity="0.55" />
          <circle cx="24" cy="60" r="3" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="64" cy="60" r="3" fill="none" stroke="#fbbf24" strokeWidth="1.5" />
          <circle cx="34" cy="59" r="3.2" fill="#fb7185" opacity="0.48" />
          <circle cx="54" cy="59" r="3.2" fill="#fb7185" opacity="0.48" />
          <circle cx="37.5" cy="54" r="2.2" fill="#0f172a" />
          <circle cx="50.5" cy="54" r="2.2" fill="#0f172a" />
          <path d="M39 64 Q44 68 49 64" stroke="#991b1b" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        </>
      )}

      {charId === 'bianca' && (
        <>
          <path d="M14 128 C14 78 74 78 74 128 Z" fill="#be185d" stroke={rim} strokeWidth="1.1" strokeOpacity="0.6" />
          <path d="M16 60 C16 20 72 20 72 60 L75 96 L13 96 Z" fill="#500724" />
          <polygon points="31,32 37,18 44,27 51,18 57,32" fill="#fbbf24" stroke="#fef3c7" strokeWidth="0.8" />
          <circle cx="44" cy="54" r="19.5" fill={skin} stroke={rim} strokeWidth="1" strokeOpacity="0.6" />
          <circle cx="37.5" cy="54" r="2.3" fill="#0f172a" />
          <circle cx="50.5" cy="54" r="2.3" fill="#0f172a" />
          <path d="M37 63 Q44 69 51 63" stroke="#9d174d" strokeWidth="2" fill="none" strokeLinecap="round" />
        </>
      )}

      {charId === 'jayden' && (
        <>
          <path d="M16 128 C16 82 72 82 72 128 Z" fill="#c2410c" stroke={rim} strokeWidth="1" strokeOpacity="0.45" />
          <circle cx="44" cy="54" r="19.5" fill={skin} stroke={rim} strokeWidth="0.9" strokeOpacity="0.55" />
          <path d="M23 48 C25 28 63 28 65 48 Z" fill="#18181b" />
          <rect x="20" y="45" width="49" height="5" rx="2.5" fill="#fb923c" />
          <circle cx="37.5" cy="55" r="2.1" fill="#0f172a" />
          <circle cx="50.5" cy="55" r="2.1" fill="#0f172a" />
          <path d="M38 64 Q44 67 50 64" stroke="#1e293b" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        </>
      )}

      {charId === 'yoyo' && (
        <>
          <path d="M20 128 C20 84 68 84 68 128 Z" fill="#db2777" stroke={rim} strokeWidth="1" strokeOpacity="0.5" />
          <path d="M21 58 C21 26 67 26 67 58 L69 88 L19 88 Z" fill="#3b0764" />
          <circle cx="60" cy="36" r="6" fill="#f9a8d4" />
          <circle cx="44" cy="55" r="18.5" fill={skin} stroke={rim} strokeWidth="0.9" strokeOpacity="0.55" />
          <circle cx="38" cy="55" r="2.2" fill="#0f172a" />
          <circle cx="50" cy="55" r="2.2" fill="#0f172a" />
          <path d="M39 63 Q44 67 49 63" stroke="#be185d" strokeWidth="1.7" fill="none" strokeLinecap="round" />
        </>
      )}
    </g>
  );
}

export function SeatedCharactersLayer({ departedIds = [], activeBubble }) {
  return (
    <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
      <svg viewBox="0 0 430 860" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        {SEATS.map((seat) => {
          const isExiting = departedIds.includes(seat.id);
          return (
            <g key={seat.id} transform={`translate(${seat.cx - 37}, ${seat.cy - 2}) scale(0.84)`}>
              <g className={isExiting ? 'anim-stand-exit' : ''}>
                <FriendPortrait charId={seat.id} exiting={isExiting} />
              </g>
            </g>
          );
        })}
      </svg>

      {/* Non-overlapping single comic speech bubble pinned cleanly in upper backdrop zone */}
      {activeBubble && (
        <div
          key={activeBubble.id}
          className="anim-msg-pop absolute z-30 left-4 right-4 flex justify-center"
          style={{ top: activeBubble.top || '17%' }}
        >
          <div className="relative px-3.5 py-2 rounded-2xl bg-[#faf7f0] text-stone-900 border-2 border-amber-400 shadow-[0_12px_28px_rgba(0,0,0,0.65)] max-w-[320px]">
            <div className="text-[10px] font-black text-amber-800">{activeBubble.speaker}</div>
            <div className="text-[13px] font-extrabold leading-snug">{activeBubble.line}</div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-[#faf7f0] border-r-2 border-b-2 border-amber-400 rotate-45" />
          </div>
        </div>
      )}
    </div>
  );
}

// ==================== 3. FOREGROUND ROUND MARBLE TABLE + HOTPOT + BOSCO + BILL + IPHONE ====================
export function ForegroundTabletopLayer({
  billPlaced = false,
  waiterHandActive = false,
  boscoCollapsed = false,
  phoneLit = false,
  phoneBuzzing = false,
  hideTablePhone = false,
}) {
  return (
    <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
      <svg viewBox="0 0 430 860" preserveAspectRatio="xMidYMid slice" className="w-full h-full">
        <defs>
          <radialGradient id="marbleTop" cx="50%" cy="28%" r="72%">
            <stop offset="0%" stopColor="#3c2822" />
            <stop offset="48%" stopColor="#211412" />
            <stop offset="100%" stopColor="#0f0807" />
          </radialGradient>
          <linearGradient id="rimBrass" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#78350f" />
            <stop offset="50%" stopColor="#f59e0b" />
            <stop offset="100%" stopColor="#78350f" />
          </linearGradient>
          <linearGradient id="potMetal" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#78716c" />
            <stop offset="35%" stopColor="#f5f5f4" />
            <stop offset="68%" stopColor="#a8a29e" />
            <stop offset="100%" stopColor="#44403c" />
          </linearGradient>
        </defs>

        {/* Curved dark marble & walnut round tabletop */}
        <path d="M-32 496 Q215 412 462 496 L462 880 L-32 880 Z" fill="url(#marbleTop)" />
        <path d="M-32 496 Q215 412 462 496" stroke="url(#rimBrass)" strokeWidth="4.5" fill="none" />
        {/* Marble veining reflections */}
        <path d="M40 560 Q140 520 265 590 T420 550" stroke="#fde68a" strokeWidth="1" opacity="0.1" fill="none" />
        <path d="M0 680 Q150 635 330 710" stroke="#e7e5e4" strokeWidth="1.2" opacity="0.08" fill="none" />
        <ellipse cx="215" cy="525" rx="145" ry="44" fill="#fbbf24" opacity="0.07" />

        {/* Empty porcelain plates & chopsticks */}
        <g opacity="0.92">
          <ellipse cx="105" cy="512" rx="28" ry="12" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="1.2" />
          <ellipse cx="105" cy="512" rx="18" ry="7" fill="#d6d3d1" />
          <line x1="88" y1="534" x2="128" y2="526" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />

          <ellipse cx="322" cy="508" rx="30" ry="12" fill="#e7e5e4" stroke="#a8a29e" strokeWidth="1.2" />
          <ellipse cx="322" cy="508" rx="19" ry="7" fill="#c7c2bc" />
          <line x1="305" y1="528" x2="348" y2="520" stroke="#78350f" strokeWidth="2.4" strokeLinecap="round" />

          {/* Nearly empty 十四代 sake bottle & half-full cups */}
          <g transform="translate(298, 428)">
            <rect x="6" y="0" width="8" height="20" rx="2" fill="#14532d" />
            <rect x="0" y="18" width="20" height="44" rx="5" fill="#166534" stroke="#4ade80" strokeWidth="0.6" strokeOpacity="0.4" />
            <rect x="2" y="29" width="16" height="20" fill="#faf7f0" opacity="0.92" />
            <text x="10" y="42" textAnchor="middle" fill="#1c1917" fontSize="6" fontWeight="900">
              十四
            </text>
          </g>
          {/* Sake cup 1 */}
          <path d="M276 530 L282 548 L296 548 L302 530 Z" fill="rgba(241,245,249,0.35)" stroke="#f8fafc" strokeWidth="0.8" />
          <path d="M279 538 L282 547 L296 547 L299 538 Z" fill="rgba(254,240,138,0.52)" />
          {/* Wine glass */}
          <ellipse cx="144" cy="538" rx="9" ry="3.2" fill="rgba(255,255,255,0.28)" />
          <line x1="144" y1="516" x2="144" y2="538" stroke="#f8fafc" strokeWidth="1.2" opacity="0.6" />
          <path d="M135 500 L153 500 Q152 518 144 518 Q136 518 135 500 Z" fill="rgba(185,28,28,0.58)" stroke="#f8fafc" strokeWidth="0.9" />
        </g>

        {/* Center Yin-Yang Hotpot (鴛鴦火鍋) */}
        <g transform="translate(215, 514)">
          <ellipse cx="0" cy="14" rx="74" ry="29" fill="#000" opacity="0.52" />
          {/* Pot metallic body */}
          <path d="M-66 -4 L-62 18 Q0 42 62 18 L66 -4 Z" fill="url(#potMetal)" />
          <ellipse cx="0" cy="-4" rx="66" ry="25" fill="#d6d3d1" stroke="#f5f5f4" strokeWidth="2.5" />
          {/* Left broth: spicy crimson satay */}
          <path d="M-58 -4 A58 20 0 0 1 0 -24 L0 16 A58 20 0 0 1 -58 -4 Z" fill="#991b1b" />
          <ellipse cx="-24" cy="-6" rx="14" ry="5" fill="#ea580c" opacity="0.6" />
          <circle cx="-36" cy="2" r="3" fill="#fde047" opacity="0.7" />
          {/* Right broth: creamy chicken-fish-maw */}
          <path d="M0 -24 A58 20 0 0 1 58 -4 A58 20 0 0 1 0 16 Z" fill="#fef3c7" />
          <ellipse cx="26" cy="-5" rx="14" ry="4.5" fill="#fbbf24" opacity="0.35" />
          <circle cx="18" cy="3" r="3.5" fill="#16a34a" opacity="0.65" />
          {/* Yin-Yang S-divider */}
          <path d="M0 -24 Q10 -12 0 -4 Q-10 4 0 16" stroke="#e7e5e4" strokeWidth="3.5" fill="none" />
          {/* Side handles */}
          <path d="M-66 -4 C-80 -10 -80 8 -65 6" stroke="#a8a29e" strokeWidth="4" fill="none" />
          <path d="M66 -4 C80 -10 80 8 65 6" stroke="#a8a29e" strokeWidth="4" fill="none" />
        </g>

        {/* Rising CSS hotpot steam wisps */}
        <g fill="none" stroke="#fff7ed" strokeWidth="5" strokeLinecap="round">
          <path d="M188 492 Q180 468 192 448" className="steam-1" opacity="0.4" />
          <path d="M218 488 Q228 462 214 440" className="steam-2" opacity="0.35" />
          <path d="M244 494 Q252 470 238 450" className="steam-3" opacity="0.38" />
        </g>

        {/* Bosco (foreground left side) slams face-down onto marble table! */}
        <g transform="translate(-14, 488)">
          <g className={boscoCollapsed ? 'anim-bosco-faceplant' : ''}>
            <path d="M10 175 C10 100 94 100 98 175 Z" fill="#0369a1" stroke="#38bdf8" strokeWidth="1.2" strokeOpacity="0.45" />
            <circle cx="56" cy="70" r="27" fill="#f5d2b8" stroke="#fcd34d" strokeWidth="1" strokeOpacity="0.45" />
            <path d="M28 66 C30 34 84 34 84 66 C76 50 40 50 28 66 Z" fill="#0f172a" />
            <circle cx="46" cy="74" r="4" fill="#fb7185" opacity="0.58" />
            <circle cx="67" cy="74" r="4" fill="#fb7185" opacity="0.58" />
            <line x1="41" y1="68" x2="50" y2="68" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
            <line x1="61" y1="68" x2="70" y2="68" stroke="#0f172a" strokeWidth="2" strokeLinecap="round" />
          </g>
        </g>

        {/* Red leather bill folder placed cleanly in front of the hotpot */}
        {billPlaced && (
          <g transform="translate(132, 586)">
            <ellipse cx="82" cy="88" rx="76" ry="12" fill="#000" opacity="0.55" />
            <polygon points="8,8 158,8 172,88 -6,88" fill="#7f1d1d" stroke="#d97706" strokeWidth="1.5" />
            <polygon points="18,16 148,16 158,80 8,80" fill="#450a0a" />
            {/* Peeking thermal receipt */}
            <polygon points="32,12 134,12 142,74 24,74" fill="#faf7f0" />
            <text x="83" y="30" textAnchor="middle" fill="#44403c" fontSize="8" fontWeight="800" fontFamily="monospace">
              滾得奢 VIP-08
            </text>
            <line x1="36" y1="36" x2="130" y2="36" stroke="#a8a29e" strokeWidth="0.9" strokeDasharray="3 2" />
            <text x="83" y="54" textAnchor="middle" fill="#dc2626" fontSize="13.5" fontWeight="900" fontFamily="monospace">
              HK$ 8,000.00
            </text>
            <text x="83" y="67" textAnchor="middle" fill="#78716c" fontSize="7" fontWeight="700">
              TOTAL AMOUNT DUE
            </text>
          </g>
        )}

        {/* White-gloved waiter hand sliding in to place the bill folder */}
        {waiterHandActive && (
          <g className="anim-waiter-hand-place">
            <polygon points="282,598 465,642 465,700 280,636" fill="#111827" />
            <polygon points="274,598 298,598 298,642 272,638" fill="#f8fafc" />
            <path d="M238 614 C236 598 268 594 278 604 L280 634 C264 642 238 634 238 614 Z" fill="#f1f5f9" stroke="#cbd5e1" strokeWidth="1" />
            <ellipse cx="236" cy="616" rx="14" ry="8" fill="#f8fafc" />
          </g>
        )}
      </svg>

      {/* Bosco Zzz... floating bubble after faceplant */}
      {boscoCollapsed && (
        <div className="anim-msg-pop absolute left-6 top-[56%] px-2.5 py-1 rounded-xl bg-sky-950/90 border border-sky-400/50 text-[12px] font-black text-sky-200 shadow-lg">
          Zzz... 🍺
        </div>
      )}

      {/* Player's tabletop iPhone resting at bottom-right corner */}
      {!hideTablePhone && (
        <div
          className={`absolute right-4 bottom-8 w-[108px] h-[156px] rounded-[20px] border-[3px] border-[#3a3f4b] shadow-[0_18px_32px_rgba(0,0,0,0.88)] overflow-hidden transition-all duration-300 ${
            phoneBuzzing ? 'anim-phone-table-buzz' : ''
          }`}
          style={{
            transform: 'perspective(560px) rotateX(40deg) rotateZ(-14deg)',
            background: phoneLit
              ? 'linear-gradient(180deg, #0f172a 0%, #1e293b 100%)'
              : 'linear-gradient(135deg, #1b222c 0%, #090b0f 55%, #12161f 100%)',
            boxShadow: phoneLit
              ? '0 0 28px rgba(56, 189, 248, 0.55), 0 18px 34px rgba(0,0,0,0.85)'
              : '0 18px 32px rgba(0,0,0,0.88)',
          }}
        >
          {/* Screen notch */}
          <div className="w-10 h-2.5 mx-auto mt-1.5 rounded-full bg-black/90" />
          {phoneLit ? (
            <div className="px-2 pt-3 text-center">
              <div className="font-mono-num text-[22px] font-bold text-white leading-none">23:30</div>
              <div className="mt-2.5 rounded-lg bg-red-950/90 border border-red-400/70 p-1.5 text-left">
                <div className="text-[7px] font-black text-red-300">銀行通知</div>
                <div className="text-[8px] font-bold text-white leading-tight mt-0.5">
                  已簽賬 HKD 8,000.00
                </div>
              </div>
            </div>
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-transparent via-white/8 to-transparent" />
          )}
        </div>
      )}
    </div>
  );
}

// ==================== 4. TUXEDO WAITER HOLDING 3D WIRELESS POS TERMINAL ====================
export function WaiterPosOverlay({ approved = false, receiptPrinted = false, nfcRipple = false }) {
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-start pt-6 pointer-events-none">
      {/* Low-angle Waiter Half-Body Silhouette */}
      <svg viewBox="0 0 430 460" className="w-full h-[350px] absolute top-0 left-0 opacity-95">
        <defs>
          <linearGradient id="suitGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1e222b" />
            <stop offset="100%" stopColor="#090b10" />
          </linearGradient>
        </defs>
        {/* Shoulders & tuxedo */}
        <path d="M40 460 L66 196 Q145 148 215 148 Q285 148 364 196 L390 460 Z" fill="url(#suitGrad)" stroke="#d97706" strokeWidth="1.2" strokeOpacity="0.35" />
        {/* Crisp white shirt V */}
        <polygon points="172,158 258,158 215,310" fill="#f1f5f9" opacity="0.92" />
        {/* Suit lapels */}
        <polygon points="172,158 136,245 215,310 185,205" fill="#111319" />
        <polygon points="258,158 294,245 215,310 245,205" fill="#111319" />
        {/* Bowtie */}
        <polygon points="215,172 194,162 194,182" fill="#0f172a" />
        <polygon points="215,172 236,162 236,182" fill="#0f172a" />
        <circle cx="215" cy="172" r="4" fill="#1f2937" />
        {/* Waiter calm shadowed head */}
        <circle cx="215" cy="96" r="44" fill="#151821" stroke="#fbbf24" strokeWidth="1.4" strokeOpacity="0.35" />
        <path d="M174 88 C178 46 254 46 256 88 C242 70 190 70 174 88 Z" fill="#090b10" />
      </svg>

      {/* 3D Wireless POS Terminal held forward by white-gloved hands */}
      <div className="relative mt-[86px] flex flex-col items-center">
        {/* Thermal receipt extruding out top slot */}
        <div className="w-[154px] h-[64px] overflow-hidden flex items-end justify-center -mb-2 z-0">
          {receiptPrinted && (
            <div className="anim-receipt-extrude w-[144px] thermal-paper rounded-t-md px-3 py-1.5 border border-stone-300 shadow-lg text-center">
              <div className="text-[8.5px] font-black text-stone-700">滾得奢 HOTPOT</div>
              <div className="font-mono-num text-[12px] font-black text-stone-900">$8,000.00</div>
              <div className="text-[7.5px] font-mono-num font-bold text-emerald-700">APPROVED *8821</div>
            </div>
          )}
        </div>

        {/* White-gloved hands flanking POS */}
        <div className="relative flex items-center">
          <div className="w-8 h-24 rounded-l-full bg-[#f1f5f9] border border-slate-300 shadow-xl -mr-2.5 translate-y-4 rotate-[-6deg]" />

          {/* POS Terminal 3D body */}
          <div
            className="relative z-10 w-[212px] rounded-[28px] bg-gradient-to-b from-[#2f3542] via-[#1c212b] to-[#0f1218] border border-white/20 p-3 shadow-[0_28px_60px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.2)]"
            style={{ transform: 'perspective(680px) rotateX(14deg)' }}
          >
            {/* Printer slot */}
            <div className="w-32 h-1.5 mx-auto rounded-full bg-black border border-white/10 mb-2" />

            {/* NFC contact wave target + expanding ripple */}
            <div className="relative flex items-center justify-center gap-1.5 py-1 mb-1.5">
              {nfcRipple && (
                <>
                  <span className="anim-nfc-ripple absolute w-14 h-14 rounded-full border-2 border-emerald-300" />
                  <span className="anim-nfc-ripple absolute w-10 h-10 rounded-full border-2 border-emerald-200" style={{ animationDelay: '0.14s' }} />
                </>
              )}
              <Wifi
                className={`w-4 h-4 rotate-90 ${approved ? 'text-emerald-300' : 'text-emerald-400 animate-pulse'}`}
              />
              <span className={`text-[10px] font-black tracking-[0.18em] ${approved ? 'text-emerald-200' : 'text-emerald-300/90'}`}>
                {approved ? 'CONTACT OK' : 'NFC ZONE'}
              </span>
            </div>

            {/* Cold glaring LCD Screen */}
            <div
              className={`rounded-xl border px-3 py-3.5 text-center font-mono-num transition-all duration-200 ${
                approved
                  ? 'bg-[#059669] border-emerald-200 text-white shadow-[0_0_28px_rgba(16,185,129,0.85)]'
                  : 'bg-[#07261c] border-emerald-400/55 text-emerald-300 shadow-[0_0_22px_rgba(16,185,129,0.35),inset_0_0_18px_rgba(16,185,129,0.18)]'
              }`}
            >
              {approved ? (
                <div className="flex flex-col items-center gap-0.5">
                  <div className="flex items-center gap-1 text-[16px] font-black">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>APPROVED</span>
                  </div>
                  <div className="text-[11px] font-bold">HKD 8,000.00</div>
                </div>
              ) : (
                <>
                  <div className="text-[19px] font-black tracking-tight">HKD 8,000.00</div>
                  <div className="text-[10px] font-bold tracking-[0.22em] mt-1 animate-pulse">
                    TAP CARD
                  </div>
                </>
              )}
            </div>

            {/* Physical keypad hint */}
            <div className="grid grid-cols-3 gap-1.5 mt-2.5 px-2">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-2.5 rounded bg-[#0a0c11] border border-white/5" />
              ))}
            </div>
          </div>

          <div className="w-8 h-24 rounded-r-full bg-[#f1f5f9] border border-slate-300 shadow-xl -ml-2.5 translate-y-4 rotate-[6deg]" />
        </div>
      </div>
    </div>
  );
}

// ==================== 5. FIRST-PERSON RIGHT HAND HOLDING 3D BLACK CARD ====================
export function FirstPersonCardHand({
  dragY = 0,
  isDragging = false,
  approved = false,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onTapCard,
}) {
  const reachScale = 1 - Math.min(0.18, Math.abs(dragY) / 900);

  return (
    <div className="absolute inset-x-0 bottom-0 z-40 flex flex-col items-center pb-1">
      {/* Subtle floating drag/tap hint above the card */}
      {!approved && (
        <div className="anim-gesture-float mb-1.5 flex flex-col items-center pointer-events-none">
          <ChevronUp className="w-5 h-5 text-emerald-300 -mb-2.5" />
          <ChevronUp className="w-5 h-5 text-emerald-300/60" />
          <div className="mt-1 px-3 py-1 rounded-full bg-black/65 backdrop-blur-md border border-emerald-400/45 text-[11px] font-extrabold text-emerald-200 shadow-lg">
            向上推／點擊拍卡 $8,000
          </div>
        </div>
      )}

      {/* Draggable & clickable First-Person Right Hand + 3D Black Card */}
      <button
        id="btn-pov-card"
        type="button"
        disabled={approved}
        onClick={onTapCard}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        style={{
          touchAction: 'none',
          transform: `perspective(720px) translate3d(0, ${dragY}px, 0) scale(${reachScale}) rotateX(${approved ? 34 : 18}deg)`,
          transition: isDragging ? 'none' : 'transform 0.34s cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className="relative flex flex-col items-center cursor-grab active:cursor-grabbing bg-transparent border-0 p-0 focus:outline-none"
        aria-label="向上推或點擊拍卡 $8,000"
      >
        {/* 3D Matte Black Metallic Credit Card */}
        <div className="relative z-10 w-[228px] h-[126px] rounded-2xl bg-gradient-to-br from-[#2b2d34] via-[#121318] to-[#040507] border border-amber-200/45 p-3.5 shadow-[0_22px_42px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.2)] flex flex-col justify-between text-left">
          <div className="flex items-center justify-between">
            <div className="w-9 h-7 rounded-md bg-gradient-to-br from-amber-200 via-amber-400 to-yellow-600" />
            <div className="flex items-center gap-1.5 text-amber-200/85">
              <CreditCard className="w-4 h-4" />
              <Wifi className="w-4 h-4 rotate-90" />
            </div>
          </div>
          <div>
            <div className="font-mono-num text-[14px] tracking-[0.18em] text-slate-100 font-bold">
              HUMAN ATM 8821
            </div>
            <div className="flex items-center justify-between mt-1 text-[9px] tracking-[0.2em] text-amber-200/75 font-bold uppercase">
              <span>•••• •••• •••• 8821</span>
              <span>PLATINUM</span>
            </div>
          </div>
        </div>

        {/* Stylized First-Person Right Hand & Wrist gripping the card from below */}
        <svg viewBox="0 0 240 96" className="w-[240px] h-[96px] -mt-5 relative z-20 pointer-events-none">
          {/* Thumb overlapping right bottom corner of card */}
          <path d="M168 30 C166 10 198 6 206 26 L204 58 L166 56 Z" fill="#e6b89c" stroke="#c89376" strokeWidth="1.2" />
          {/* Palm & forearm reaching up from player POV */}
          <path d="M74 96 L94 42 C104 28 190 28 202 48 L226 96 Z" fill="#d9a587" />
          <path d="M116 96 L142 54 L196 58 L214 96 Z" fill="#c89376" opacity="0.35" />
          {/* Dark blazer cuff */}
          <path d="M78 96 L90 76 L220 76 L232 96 Z" fill="#18181b" />
          <line x1="90" y1="77" x2="220" y2="77" stroke="#f8fafc" strokeWidth="2.5" opacity="0.82" />
        </svg>
      </button>
    </div>
  );
}

// ==================== 6. FIRST-PERSON HANDS GRIPPING RISING IPHONE ====================
export function FirstPersonPickupHands() {
  return (
    <div className="pointer-events-none absolute inset-0 z-[88] anim-pickup-hand flex items-end justify-between px-0 pb-6">
      {/* Left thumb gripping bezel */}
      <div className="w-11 h-28 rounded-r-full bg-gradient-to-r from-[#c89376] to-[#e6b89c] border border-[#b07c62]/60 shadow-2xl -ml-3 mb-16" />
      {/* Right hand gripping bezel */}
      <div className="w-12 h-32 rounded-l-full bg-gradient-to-l from-[#c89376] to-[#e6b89c] border border-[#b07c62]/60 shadow-2xl -mr-3 mb-12" />
    </div>
  );
}
