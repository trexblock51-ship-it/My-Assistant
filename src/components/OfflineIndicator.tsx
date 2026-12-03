import { WifiOff } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  return (
    <AnimatePresence>
      {!isOnline && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-4 left-4 z-40 max-w-[calc(100vw-2rem)] flex items-center gap-2 rounded-xl border border-amber-300 dark:border-amber-700/70 bg-amber-50 dark:bg-amber-950/95 px-3.5 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 shadow-lg backdrop-blur-sm print:hidden"
        >
          <WifiOff className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0" />
          <span className="truncate">
            គ្មានអ៊ីនធឺណិត — កំពុងប្រើទិន្នន័យរក្សាទុកក្នុងម៉ាស៊ីន
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
