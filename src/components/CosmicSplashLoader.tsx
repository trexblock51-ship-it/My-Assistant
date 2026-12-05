import { motion } from 'motion/react';
import { useId } from 'react';

interface CosmicSplashLoaderProps {
  message?: string;
}

export function CosmicSplashLoader({
  message = 'កំពុងផ្ទុកគណនីរបស់អ្នក...',
}: CosmicSplashLoaderProps) {
  const ringGradId = useId();
  const emblemGradId = useId();

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative min-h-[100dvh] pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] flex items-center justify-center px-6 cosmic-canvas text-slate-800 dark:text-slate-100 overflow-hidden"
    >
      {/* Ambient Cosmic Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div className="w-80 h-80 sm:w-[440px] sm:h-[440px] rounded-full bg-gradient-to-tr from-blue-600/20 via-sky-400/15 to-amber-400/15 dark:from-blue-600/30 dark:via-sky-400/20 dark:to-amber-400/15 blur-3xl animate-aurora-shift" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-xs sm:max-w-sm cosmic-glass rounded-3xl p-7 sm:p-8 flex flex-col items-center text-center gap-6"
      >
        {/* Orbital Sapphire & Gold Crest */}
        <div className="relative w-28 h-28 flex items-center justify-center">
          {/* Outer Soft Halo */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-gradient-to-tr from-sky-400/35 via-blue-500/25 to-amber-300/30 blur-lg animate-creator-halo"
          />

          {/* Rotating Perimeter Energy Ring */}
          <div
            aria-hidden="true"
            className="absolute inset-1 rounded-full p-[2px] overflow-hidden"
          >
            <div
              className="absolute inset-[-100%] animate-perimeter-orbit"
              style={{
                background:
                  'conic-gradient(from 0deg, transparent 0deg, rgba(56, 189, 248, 0.95) 55deg, rgba(254, 243, 199, 0.95) 90deg, rgba(37, 99, 235, 0.85) 135deg, transparent 200deg, transparent 220deg, rgba(56, 189, 248, 0.75) 290deg, transparent 350deg)',
              }}
            />
            <div className="relative w-full h-full rounded-full cosmic-glass" />
          </div>

          {/* Inner Medallion Emblem */}
          <div className="relative z-10 w-20 h-20 rounded-full cosmic-tile-active flex items-center justify-center shadow-[0_0_32px_rgba(37,99,235,0.55)]">
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className="w-12 h-12"
            >
              <defs>
                <linearGradient id={ringGradId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#fef3c7" />
                  <stop offset="55%" stopColor="#e0f2fe" />
                  <stop offset="100%" stopColor="#7dd3fc" />
                </linearGradient>
                <linearGradient id={emblemGradId} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#ffffff" />
                  <stop offset="100%" stopColor="#bae6fd" />
                </linearGradient>
              </defs>

              <circle
                cx="32"
                cy="32"
                r="24"
                fill="none"
                stroke={`url(#${ringGradId})`}
                strokeWidth="2.5"
                strokeDasharray="110 28"
                strokeLinecap="round"
              />
              {/* Clock Hands + Check Accent */}
              <path
                d="M32 18 V32 L41 37"
                fill="none"
                stroke={`url(#${emblemGradId})`}
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="32" cy="32" r="3" fill="#fef08a" />
            </svg>
          </div>

          {/* Subtle Twinkling Starlight Accents */}
          <span
            aria-hidden="true"
            className="absolute top-1.5 right-3 w-2 h-2 rounded-full bg-amber-200 shadow-[0_0_10px_rgba(253,230,138,0.95)] animate-star-twinkle"
          />
          <span
            aria-hidden="true"
            className="absolute bottom-2 left-2.5 w-1.5 h-1.5 rounded-full bg-sky-200 shadow-[0_0_8px_rgba(186,230,253,0.95)] animate-star-twinkle"
            style={{ animationDelay: '-1.1s' }}
          />
        </div>

        {/* Brand & Status */}
        <div className="space-y-1.5">
          <h1 className="text-2xl font-display font-bold tracking-tight text-slate-900 dark:text-white">
            វត្តមាន
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-sky-200/80">
            កំណត់ត្រាវត្តមាន និងម៉ោងធ្វើការ
          </p>
        </div>

        {/* Sleek Animated Energy Bar */}
        <div className="w-full space-y-2.5">
          <div className="relative h-1.5 w-48 mx-auto rounded-full cosmic-subcard overflow-hidden">
            <motion.div
              aria-hidden="true"
              initial={{ x: '-100%' }}
              animate={{ x: '220%' }}
              transition={{
                duration: 1.45,
                repeat: Infinity,
                ease: [0.4, 0, 0.2, 1],
              }}
              className="h-full w-1/2 rounded-full bg-gradient-to-r from-transparent via-sky-400 to-amber-200 shadow-[0_0_12px_rgba(56,189,248,0.9)]"
            />
          </div>

          <p className="text-xs sm:text-sm font-medium text-slate-600 dark:text-sky-100/90">
            {message}
          </p>
        </div>
      </motion.div>
    </div>
  );
}
