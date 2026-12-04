import { Briefcase, Crown, Leaf, Sparkles, Star } from 'lucide-react';
import { useId } from 'react';
import type {
  ProfileAvatarFrame,
  ProfileAvatarSticker,
  ProfilePresenceStatus,
} from '../types/profile';

interface ProfileAvatarProps {
  photoURL?: string | null;
  label: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  isCreator?: boolean;
  frame?: ProfileAvatarFrame;
  sticker?: ProfileAvatarSticker;
  presenceDot?: ProfilePresenceStatus | 'offline' | null;
}

const FRAME_GRADIENTS: Record<Exclude<ProfileAvatarFrame, 'classic' | 'creator_aurora'>, string> = {
  ocean:
    'conic-gradient(from 0deg, #0c4a6e, #0284c7, #38bdf8, #e0f2fe, #2563eb, #0c4a6e)',
  emerald:
    'conic-gradient(from 0deg, #064e3b, #059669, #34d399, #d1fae5, #0d9488, #064e3b)',
  royal:
    'conic-gradient(from 0deg, #312e81, #4f46e5, #818cf8, #e0e7ff, #7c3aed, #312e81)',
};

const SIZE_CLASSES = {
  sm: {
    core: 'w-7 h-7 text-xs',
    outer: 'w-[34px] h-[34px]',
    haloInset: '-inset-1',
    orbitInset: '-inset-[2px]',
    innerCutout: 'w-[calc(100%-4px)] h-[calc(100%-4px)] p-[1px]',
    stickerBox: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5',
    stickerIcon: 'w-2 h-2',
    dot: 'w-2.5 h-2.5 -bottom-0.5 -right-0.5 border-[1.5px]',
  },
  md: {
    core: 'w-10 h-10 text-sm',
    outer: 'w-[46px] h-[46px]',
    haloInset: '-inset-1.5',
    orbitInset: '-inset-[3px]',
    innerCutout: 'w-[calc(100%-5px)] h-[calc(100%-5px)] p-[1.5px]',
    stickerBox: 'w-4 h-4 -bottom-0.5 -right-0.5',
    stickerIcon: 'w-2.5 h-2.5',
    dot: 'w-3 h-3 -bottom-0.5 -right-0.5 border-2',
  },
  lg: {
    core: 'w-12 h-12 text-lg',
    outer: 'w-[56px] h-[56px]',
    haloInset: '-inset-2',
    orbitInset: '-inset-[5px]',
    innerCutout: 'w-[calc(100%-6px)] h-[calc(100%-6px)] p-[1.5px]',
    stickerBox: 'w-5 h-5 -bottom-0.5 -right-0.5',
    stickerIcon: 'w-2.5 h-2.5',
    dot: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5 border-2',
  },
  xl: {
    core: 'w-20 h-20 text-2xl',
    outer: 'w-[90px] h-[90px]',
    haloInset: '-inset-2.5',
    orbitInset: '-inset-[7px]',
    innerCutout: 'w-[calc(100%-7px)] h-[calc(100%-7px)] p-[2px]',
    stickerBox: 'w-6 h-6 bottom-0 right-0',
    stickerIcon: 'w-3.5 h-3.5',
    dot: 'w-4 h-4 bottom-0.5 right-0.5 border-2',
  },
} as const;

export function ProfileAvatar({
  photoURL,
  label,
  size = 'sm',
  isCreator = false,
  frame,
  sticker,
  presenceDot = null,
}: ProfileAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const initial = (label.trim().charAt(0) || 'U').toUpperCase();
  const dims = SIZE_CLASSES[size];

  const effectiveFrame: ProfileAvatarFrame =
    frame ?? (isCreator ? 'creator_aurora' : 'classic');
  const effectiveSticker: ProfileAvatarSticker =
    sticker ?? (isCreator ? 'spark' : 'none');

  const isAurora = isCreator && effectiveFrame === 'creator_aurora';
  const hasStyledFrame = effectiveFrame !== 'classic';
  const bladeGradId = `imperial-blade-${uid}`;
  const crestGradId = `imperial-crest-${uid}`;

  const coreAvatar = photoURL ? (
    <img
      src={photoURL}
      alt={label}
      referrerPolicy="no-referrer"
      className={
        hasStyledFrame
          ? 'w-full h-full rounded-full object-cover object-center bg-slate-950'
          : `${dims.core} rounded-full border border-slate-200 dark:border-slate-700 shrink-0 object-cover object-center bg-slate-950`
      }
    />
  ) : (
    <span
      className={
        hasStyledFrame
          ? 'w-full h-full rounded-full bg-blue-100 dark:bg-blue-900/70 text-blue-700 dark:text-blue-200 flex items-center justify-center font-semibold'
          : `${dims.core} rounded-full bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-blue-300 flex items-center justify-center font-semibold shrink-0`
      }
    >
      {initial}
    </span>
  );

  const renderStickerBadge = () => {
    if (presenceDot) {
      const dotColorClass =
        presenceDot === 'online'
          ? 'bg-emerald-500'
          : presenceDot === 'busy'
          ? 'bg-rose-500'
          : presenceDot === 'away'
          ? 'bg-amber-500'
          : 'bg-slate-400 dark:bg-slate-500';
      return (
        <span
          aria-hidden="true"
          className={`absolute z-30 rounded-full border-white dark:border-slate-900 ${dims.dot} ${dotColorClass}`}
        />
      );
    }

    if (size === 'sm' && !isCreator) return null;
    if (effectiveSticker === 'none') return null;

    if (effectiveSticker === 'crown' && isCreator) {
      if (size === 'sm') return null;
      return (
        <span
          aria-hidden="true"
          className={`absolute z-30 rounded-full bg-gradient-to-br from-amber-300 via-amber-500 to-yellow-600 text-slate-950 border-2 border-slate-950 dark:border-slate-900 flex items-center justify-center shadow-md shadow-amber-500/40 ${dims.stickerBox}`}
        >
          <Crown className={dims.stickerIcon} strokeWidth={2.6} />
        </span>
      );
    }

    const badgeConfig: Record<
      Exclude<ProfileAvatarSticker, 'none' | 'crown'>,
      { Icon: typeof Star; bg: string }
    > = {
      spark: { Icon: Sparkles, bg: 'bg-indigo-600 dark:bg-indigo-500 text-white' },
      leaf: { Icon: Leaf, bg: 'bg-emerald-600 dark:bg-emerald-500 text-white' },
      star: { Icon: Star, bg: 'bg-blue-600 dark:bg-blue-500 text-white' },
      briefcase: { Icon: Briefcase, bg: 'bg-slate-700 dark:bg-slate-600 text-white' },
    };

    if (effectiveSticker === 'crown') return null;
    const cfg = badgeConfig[effectiveSticker];
    const StickerIcon = cfg.Icon;

    return (
      <span
        aria-hidden="true"
        className={`absolute z-30 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-xs ${dims.stickerBox} ${cfg.bg}`}
      >
        <StickerIcon className={dims.stickerIcon} strokeWidth={2.4} />
      </span>
    );
  };

  if (!hasStyledFrame) {
    return (
      <span className="relative inline-flex items-center justify-center shrink-0">
        {coreAvatar}
        {renderStickerBadge()}
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 ${dims.outer}`}
      aria-label={label}
    >
      {/* Layer 1: Deep atmospheric luxury gold + electric cyan aura */}
      {isAurora && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute ${dims.haloInset} rounded-full bg-gradient-to-tr from-amber-500/55 via-sky-400/45 to-indigo-500/50 blur-[7px] animate-creator-halo`}
        />
      )}

      {/* Layer 2: Counter-rotating precision orbital blade ring (md, lg, xl) */}
      {isAurora && size !== 'sm' && (
        <span
          aria-hidden="true"
          className={`pointer-events-none absolute ${dims.orbitInset} z-20 animate-creator-orbit-reverse drop-shadow-[0_0_5px_rgba(251,191,36,0.7)]`}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full block" fill="none">
            <defs>
              <linearGradient id={bladeGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef08a" />
                <stop offset="35%" stopColor="#f59e0b" />
                <stop offset="68%" stopColor="#38bdf8" />
                <stop offset="100%" stopColor="#fef9c3" />
              </linearGradient>
            </defs>
            {/* Twin opposing razor arcs */}
            <circle
              cx="50"
              cy="50"
              r="46.5"
              stroke={`url(#${bladeGradId})`}
              strokeWidth={size === 'xl' ? '1.8' : '2.1'}
              strokeDasharray="46 32 18 50"
              strokeLinecap="round"
              opacity="0.95"
            />
            <circle
              cx="50"
              cy="50"
              r="43"
              stroke="#38bdf8"
              strokeWidth="0.9"
              strokeDasharray="10 18 4 14"
              strokeLinecap="round"
              opacity="0.7"
            />
            {/* Four cardinal diamond blade tips */}
            <polygon points="50,0.5 52.8,4.5 50,7.4 47.2,4.5" fill="#fef08a" />
            <polygon points="50,99.5 52.8,95.5 50,92.6 47.2,95.5" fill="#38bdf8" />
            <polygon points="0.5,50 4.5,47.2 7.4,50 4.5,52.8" fill="#fbbf24" />
            <polygon points="99.5,50 95.5,47.2 92.6,50 95.5,52.8" fill="#7dd3fc" />
          </svg>
        </span>
      )}

      {/* Layer 3: Top apex imperial diamond crest + corner star flares (lg & xl) */}
      {isAurora && (size === 'lg' || size === 'xl') && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 14"
            className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-30 drop-shadow-[0_0_6px_rgba(251,191,36,0.95)] ${
              size === 'xl'
                ? '-top-[8px] w-[24px] h-[14px]'
                : '-top-[6px] w-[18px] h-[10px]'
            }`}
          >
            <defs>
              <linearGradient id={crestGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fef9c3" />
                <stop offset="50%" stopColor="#f59e0b" />
                <stop offset="100%" stopColor="#38bdf8" />
              </linearGradient>
            </defs>
            <path
              d="M12 0.5L15.6 6.5L22.5 7.5L16.5 10.8L12 13.5L7.5 10.8L1.5 7.5L8.4 6.5L12 0.5Z"
              fill={`url(#${crestGradId})`}
              stroke="#090d16"
              strokeWidth="1.1"
            />
          </svg>

          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute -top-1 -left-1.5 z-30 w-3 h-3 text-amber-300 drop-shadow-[0_0_5px_rgba(251,191,36,0.9)] animate-star-twinkle"
            fill="currentColor"
          >
            <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute top-0.5 -right-2 z-30 w-2.5 h-2.5 text-sky-300 drop-shadow-[0_0_5px_rgba(56,189,248,0.95)] animate-star-twinkle"
            style={{ animationDelay: '-1.15s' }}
            fill="currentColor"
          >
            <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
          </svg>
        </>
      )}

      {/* Layer 4: Primary blazing obsidian-gold-cyan liquid-light bezel */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full ${
          isAurora ? 'animate-creator-orbit' : 'animate-frame-orbit'
        }`}
        style={{
          background: isAurora
            ? 'conic-gradient(from 0deg, #090d16 0deg, #b45309 18deg, #f59e0b 36deg, #fef08a 52deg, #ffffff 60deg, #38bdf8 82deg, #0369a1 112deg, #090d16 155deg, #090d16 180deg, #b45309 198deg, #fbbf24 218deg, #fef9c3 236deg, #ffffff 244deg, #38bdf8 268deg, #1d4ed8 298deg, #090d16 340deg, #090d16 360deg)'
            : FRAME_GRADIENTS[
                effectiveFrame as Exclude<
                  ProfileAvatarFrame,
                  'classic' | 'creator_aurora'
                >
              ],
        }}
      />

      {/* Layer 5: Dark obsidian metallic inner bezel seating the avatar */}
      <span
        className={`relative z-10 ${dims.innerCutout} rounded-full flex items-center justify-center overflow-hidden ${
          isAurora
            ? 'bg-slate-950 ring-1 ring-amber-300/45 shadow-inner'
            : 'bg-white dark:bg-slate-900'
        }`}
      >
        {coreAvatar}
      </span>

      {renderStickerBadge()}
    </span>
  );
}
