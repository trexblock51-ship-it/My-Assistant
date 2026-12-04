import { useId } from 'react';

export function AngkorMoonlightBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 960 220"
      preserveAspectRatio="xMidYMax slice"
      className="pointer-events-none absolute inset-0 w-full h-full opacity-90"
    >
      <defs>
        <radialGradient id="angkor-moon-glow" cx="56%" cy="38%" r="36%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.95" />
          <stop offset="22%" stopColor="#fde68a" stopOpacity="0.45" />
          <stop offset="55%" stopColor="#d97706" stopOpacity="0.14" />
          <stop offset="100%" stopColor="#060b16" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="angkor-sky-grad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#050914" />
          <stop offset="55%" stopColor="#0c1730" />
          <stop offset="100%" stopColor="#141e38" />
        </linearGradient>
        <linearGradient id="angkor-temple-gold" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.65" />
          <stop offset="45%" stopColor="#78350f" stopOpacity="0.72" />
          <stop offset="100%" stopColor="#050914" stopOpacity="0.96" />
        </linearGradient>
        <linearGradient id="angkor-horizon-rim" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0" />
          <stop offset="35%" stopColor="#fbbf24" stopOpacity="0.55" />
          <stop offset="65%" stopColor="#fef08a" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
        </linearGradient>
      </defs>

      <rect width="960" height="220" fill="url(#angkor-sky-grad)" />
      <rect width="960" height="220" fill="url(#angkor-moon-glow)" />

      {/* Distant stars */}
      <g fill="#fef3c7" opacity="0.55">
        <circle cx="140" cy="36" r="1.2" />
        <circle cx="220" cy="64" r="1" />
        <circle cx="310" cy="28" r="1.4" />
        <circle cx="430" cy="48" r="1.1" />
        <circle cx="670" cy="32" r="1.3" />
        <circle cx="745" cy="58" r="1" />
        <circle cx="840" cy="26" r="1.5" />
        <circle cx="895" cy="70" r="1.1" />
      </g>

      {/* Glowing Full Moon */}
      <circle cx="536" cy="82" r="34" fill="#fef9c3" opacity="0.92" />
      <circle cx="536" cy="82" r="46" fill="#fde68a" opacity="0.18" />

      {/* Angkor Wat Five-Tower Silhouette */}
      <g fill="url(#angkor-temple-gold)" stroke="#fbbf24" strokeOpacity="0.35" strokeWidth="0.7">
        {/* Left outer gallery + tower */}
        <path d="M470 198 V152 H502 V128 L508 118 L514 102 L519 118 L525 128 V152 H554" />
        {/* Inner left tower */}
        <path d="M554 198 V136 H572 V106 L580 86 L588 64 L596 86 L604 106 V136 H622" />
        {/* Center highest lotus prang */}
        <path d="M622 198 V126 H640 V92 L649 68 L658 38 L667 68 L676 92 V126 H694" />
        {/* Inner right tower */}
        <path d="M694 198 V136 H712 V106 L720 86 L728 64 L736 86 L744 106 V136 H762" />
        {/* Right outer gallery + tower */}
        <path d="M762 198 V152 H792 V128 L798 118 L804 102 L810 118 L816 128 V152 H848 V198 Z" />
        {/* Lower temple base & causeway */}
        <rect x="446" y="168" width="424" height="32" fill="#060b16" fillOpacity="0.88" />
        <path d="M446 168 H870" stroke="#fbbf24" strokeOpacity="0.45" strokeWidth="1" />
      </g>

      {/* Sugar Palm Trees */}
      <g fill="#050914" stroke="#f59e0b" strokeOpacity="0.22" strokeWidth="0.6">
        {/* Left palm */}
        <path d="M366 200 Q370 140 374 96" stroke="#050914" strokeWidth="4" fill="none" />
        <path d="M374 96 C356 84 344 92 338 102 C352 96 364 98 374 96 Z" />
        <path d="M374 96 C364 78 370 68 380 62 C376 76 376 86 374 96 Z" />
        <path d="M374 96 C392 84 404 90 410 102 C396 96 386 98 374 96 Z" />
        <path d="M374 96 C386 106 394 114 396 126 C386 114 380 106 374 96 Z" />

        {/* Right palm */}
        <path d="M892 200 Q888 136 882 88" stroke="#050914" strokeWidth="4.5" fill="none" />
        <path d="M882 88 C864 76 852 84 846 95 C860 88 870 90 882 88 Z" />
        <path d="M882 88 C876 68 886 60 896 56 C890 70 886 78 882 88 Z" />
        <path d="M882 88 C900 76 914 82 920 94 C906 88 894 90 882 88 Z" />
        <path d="M882 88 C896 100 904 108 906 120 C896 108 888 98 882 88 Z" />
      </g>

      {/* Golden horizon sweeping curve */}
      <path
        d="M0 176 Q280 144 540 178 T960 170 L960 220 L0 220 Z"
        fill="#060b16"
        fillOpacity="0.88"
      />
      <path
        d="M0 176 Q280 144 540 178 T960 170"
        fill="none"
        stroke="url(#angkor-horizon-rim)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function KhmerKbachCorner({
  position,
}: {
  position: 'tl' | 'tr' | 'bl' | 'br';
}) {
  const transformClass =
    position === 'tl'
      ? 'top-1.5 left-1.5'
      : position === 'tr'
      ? 'top-1.5 right-1.5 scale-x-[-1]'
      : position === 'bl'
      ? 'bottom-1.5 left-1.5 scale-y-[-1]'
      : 'bottom-1.5 right-1.5 scale-[-1]';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 64 64"
      className={`pointer-events-none absolute ${transformClass} w-10 h-10 sm:w-12 sm:h-12 text-amber-400/85`}
      fill="none"
    >
      <path
        d="M4 46 V14 C4 8.5 8.5 4 14 4 H46"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path
        d="M10 34 V16 C10 12.6 12.6 10 16 10 H34"
        stroke="currentColor"
        strokeOpacity="0.65"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      {/* Kbach flame scroll */}
      <path
        d="M8 22 C8 13 13 8 22 8 C17 12 15 16 15 21 C12 18 10 19 8 22 Z"
        fill="currentColor"
        fillOpacity="0.85"
      />
      <path
        d="M20 12 C25 8 30 9 33 12 C29 13 25 15 22 18"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M12 20 C8 25 9 30 12 33 C13 29 15 25 18 22"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <circle cx="8" cy="8" r="2.2" fill="#fef08a" />
    </svg>
  );
}

export function KhmerLotusCrest({ className = 'w-24 h-7' }: { className?: string }) {
  const gradId = `khmer-lotus-gold-${useId().replace(/:/g, '')}`;
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 120 34"
      className={`pointer-events-none ${className}`}
      fill="none"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="45%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#b45309" />
        </linearGradient>
      </defs>
      {/* Side filigree arms */}
      <path
        d="M8 22 C22 22 30 16 42 20"
        stroke={`url(#${gradId})`}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M112 22 C98 22 90 16 78 20"
        stroke={`url(#${gradId})`}
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <circle cx="24" cy="20" r="1.6" fill="#fde68a" />
      <circle cx="96" cy="20" r="1.6" fill="#fde68a" />
      {/* Center lotus petals */}
      <path
        d="M60 3 C64 10 65 16 60 22 C55 16 56 10 60 3 Z"
        fill={`url(#${gradId})`}
      />
      <path
        d="M57 21 C49 17 45 12 44 8 C50 10 54 14 57 21 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.9"
      />
      <path
        d="M63 21 C71 17 75 12 76 8 C70 10 66 14 63 21 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.9"
      />
      <path
        d="M54 23 C45 23 39 19 36 16 C43 17 49 19 54 23 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.72"
      />
      <path
        d="M66 23 C75 23 81 19 84 16 C77 17 71 19 66 23 Z"
        fill={`url(#${gradId})`}
        fillOpacity="0.72"
      />
      <ellipse cx="60" cy="25" rx="14" ry="2" fill="#fbbf24" fillOpacity="0.45" />
    </svg>
  );
}

export function KhmerCellLotusWatermark({
  tone = 'gold',
}: {
  tone?: 'gold' | 'crimson' | 'sapphire';
}) {
  const color =
    tone === 'crimson'
      ? '#f43f5e'
      : tone === 'sapphire'
      ? '#60a5fa'
      : '#fbbf24';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 60 26"
      className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 w-9 h-4 opacity-[0.14]"
      fill="none"
    >
      <path d="M30 2 C33 9 33 15 30 20 C27 15 27 9 30 2 Z" fill={color} />
      <path d="M27 19 C21 15 18 11 17 7 C22 9 25 13 27 19 Z" fill={color} />
      <path d="M33 19 C39 15 42 11 43 7 C38 9 35 13 33 19 Z" fill={color} />
      <path d="M24 21 C17 21 12 18 10 15 C15 16 20 18 24 21 Z" fill={color} />
      <path d="M36 21 C43 21 48 18 50 15 C45 16 40 18 36 21 Z" fill={color} />
    </svg>
  );
}
