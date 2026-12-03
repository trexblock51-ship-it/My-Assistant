import { AnimatePresence, motion } from 'motion/react';

export interface CelebrationState {
  id: string;
  mode: 'checkin' | 'afternoon' | 'checkout';
  time: string;
  subtitle: string;
}

interface CheckInCelebrationProps {
  celebration: CelebrationState | null;
}

const SPARK_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];

export function CheckInCelebration({ celebration }: CheckInCelebrationProps) {
  const isCheckOut = celebration?.mode === 'checkout';

  return (
    <AnimatePresence>
      {celebration && (
        <motion.div
          key={celebration.id}
          aria-hidden="true"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 pointer-events-none flex items-center justify-center px-4"
        >
          <div className="relative flex items-center justify-center">
            {/* Subtle expanding halo ring */}
            <motion.div
              initial={{ scale: 0.72, opacity: 0.55 }}
              animate={{ scale: 1.55, opacity: 0 }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className={`absolute w-36 h-36 rounded-full border-2 ${
                isCheckOut
                  ? 'border-emerald-500/60 dark:border-emerald-400/60'
                  : 'border-blue-500/60 dark:border-blue-400/60'
              }`}
            />

            {/* Radiating micro sparks (compositor transform + opacity only) */}
            {SPARK_ANGLES.map((deg, idx) => {
              const rad = (deg * Math.PI) / 180;
              const distance = idx % 2 === 0 ? 92 : 76;
              const x = Math.round(Math.cos(rad) * distance);
              const y = Math.round(Math.sin(rad) * distance);

              return (
                <motion.span
                  key={deg}
                  initial={{ x: 0, y: 0, scale: 0.4, opacity: 0.95 }}
                  animate={{ x, y, scale: 1, opacity: 0 }}
                  transition={{
                    duration: 0.72,
                    delay: 0.03 * (idx % 3),
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className={`absolute w-2 h-2 rounded-full ${
                    idx % 3 === 0
                      ? isCheckOut
                        ? 'bg-emerald-500 dark:bg-emerald-400'
                        : 'bg-blue-600 dark:bg-blue-400'
                      : idx % 3 === 1
                      ? 'bg-amber-400 dark:bg-amber-300'
                      : 'bg-indigo-500 dark:bg-indigo-400'
                  }`}
                />
              );
            })}

            {/* Non-blocking celebration badge card */}
            <motion.div
              initial={{ scale: 0.86, y: 12, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: -8, opacity: 0 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-xl rounded-2xl px-6 py-4 flex items-center gap-3.5"
            >
              <div
                className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${
                  isCheckOut
                    ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-600 dark:text-emerald-400'
                    : 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400'
                }`}
              >
                <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
                  <motion.path
                    d="M5 12.5l4.2 4.2L19 7"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ duration: 0.3, delay: 0.06, ease: 'easeOut' }}
                  />
                </svg>
              </div>
              <div className="min-w-0">
                <div className="text-sm font-display font-bold text-slate-900 dark:text-slate-50 whitespace-nowrap">
                  {isCheckOut
                    ? 'បានបញ្ចប់វេនធ្វើការថ្ងៃនេះ'
                    : celebration.mode === 'afternoon'
                    ? 'បានចុះម៉ោងចូលវិញរសៀលរួចរាល់'
                    : 'បានចុះម៉ោងចូលរួចរាល់'}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-300 font-mono tabular-nums whitespace-nowrap mt-0.5">
                  {celebration.time} · {celebration.subtitle}
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
