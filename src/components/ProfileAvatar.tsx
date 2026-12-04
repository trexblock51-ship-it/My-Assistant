import { Briefcase, Crown, Leaf, Sparkles, Star } from 'lucide-react';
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
  ocean: 'linear-gradient(135deg, #0284c7, #38bdf8, #2563eb)',
  emerald: 'linear-gradient(135deg, #059669, #34d399, #0d9488)',
  royal: 'linear-gradient(135deg, #4f46e5, #818cf8, #7c3aed)',
};

const SIZE_CLASSES = {
  sm: {
    core: 'w-7 h-7 text-xs',
    outer: 'w-[34px] h-[34px]',
    stickerBox: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5',
    stickerIcon: 'w-2 h-2',
    dot: 'w-2.5 h-2.5 -bottom-0.5 -right-0.5 border-[1.5px]',
  },
  md: {
    core: 'w-10 h-10 text-sm',
    outer: 'w-11 h-11',
    stickerBox: 'w-4 h-4 -bottom-0.5 -right-0.5',
    stickerIcon: 'w-2.5 h-2.5',
    dot: 'w-3 h-3 -bottom-0.5 -right-0.5 border-2',
  },
  lg: {
    core: 'w-12 h-12 text-lg',
    outer: 'w-[54px] h-[54px]',
    stickerBox: 'w-5 h-5 -bottom-0.5 -right-0.5',
    stickerIcon: 'w-2.5 h-2.5',
    dot: 'w-3.5 h-3.5 -bottom-0.5 -right-0.5 border-2',
  },
  xl: {
    core: 'w-20 h-20 text-2xl',
    outer: 'w-[88px] h-[88px]',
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
  const initial = (label.trim().charAt(0) || 'U').toUpperCase();
  const dims = SIZE_CLASSES[size];

  const effectiveFrame: ProfileAvatarFrame =
    frame ?? (isCreator ? 'creator_aurora' : 'classic');
  const effectiveSticker: ProfileAvatarSticker =
    sticker ?? (isCreator ? 'spark' : 'none');

  const isAurora = isCreator && effectiveFrame === 'creator_aurora';
  const hasStyledFrame = effectiveFrame !== 'classic';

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
          className={`absolute z-20 rounded-full border-white dark:border-slate-900 ${dims.dot} ${dotColorClass}`}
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
          className={`absolute z-20 rounded-full bg-amber-500 dark:bg-amber-400 text-white dark:text-slate-950 border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-xs ${dims.stickerBox}`}
        >
          <Crown className={dims.stickerIcon} strokeWidth={2.5} />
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
        className={`absolute z-20 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center shadow-xs ${dims.stickerBox} ${cfg.bg}`}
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
      {isAurora && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-tr from-amber-400/40 via-sky-500/35 to-indigo-500/40 blur-[6px] animate-creator-halo"
        />
      )}

      {isAurora && size !== 'sm' && (
        <>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute -top-1 -left-1 z-30 w-3 h-3 text-amber-400 drop-shadow-xs animate-star-twinkle"
            fill="currentColor"
          >
            <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
          </svg>
          <svg
            aria-hidden="true"
            viewBox="0 0 16 16"
            className="pointer-events-none absolute top-0 -right-1.5 z-30 w-2.5 h-2.5 text-sky-400 drop-shadow-xs animate-star-twinkle"
            style={{ animationDelay: '-1.1s' }}
            fill="currentColor"
          >
            <path d="M8 0L9.8 6.2L16 8L9.8 9.8L8 16L6.2 9.8L0 8L6.2 6.2L8 0Z" />
          </svg>
        </>
      )}

      <span
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 rounded-full ${
          isAurora ? 'animate-creator-orbit' : ''
        }`}
        style={{
          background: isAurora
            ? 'conic-gradient(from 0deg, #f59e0b, #38bdf8, #818cf8, #f472b6, #fbbf24, #f59e0b)'
            : FRAME_GRADIENTS[
                effectiveFrame as Exclude<
                  ProfileAvatarFrame,
                  'classic' | 'creator_aurora'
                >
              ],
        }}
      />

      <span className="relative z-10 w-[calc(100%-4px)] h-[calc(100%-4px)] rounded-full p-[1.5px] bg-white dark:bg-slate-900 flex items-center justify-center overflow-hidden">
        {coreAvatar}
      </span>

      {renderStickerBadge()}
    </span>
  );
}
