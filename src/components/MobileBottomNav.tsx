import { BarChart3, History, Home, Plus, UserCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { AppView } from '../types/attendance';

interface MobileBottomNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  onAddEntry: () => void;
}

export function MobileBottomNav({
  activeView,
  onSelectView,
  onAddEntry,
}: MobileBottomNavProps) {
  const renderTab = (
    key: AppView,
    label: string,
    Icon: typeof Home
  ) => {
    const isActive = activeView === key;
    return (
      <motion.button
        key={key}
        type="button"
        whileTap={{ scale: 0.92 }}
        transition={{ duration: 0.12 }}
        onClick={() => onSelectView(key)}
        aria-current={isActive ? 'page' : undefined}
        className={`relative min-h-[48px] flex flex-col items-center justify-center gap-1 px-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-400 ${
          isActive
            ? 'text-blue-600 dark:text-sky-300'
            : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
        }`}
      >
        <motion.span
          animate={{ y: isActive ? -1 : 0, scale: isActive ? 1.06 : 1 }}
          transition={{ duration: 0.15 }}
          className="flex items-center justify-center"
        >
          <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.3 : 1.8} />
        </motion.span>
        <span className="text-[11px] font-medium leading-none whitespace-nowrap">
          {label}
        </span>
        {isActive && (
          <motion.span
            layoutId="mobile-nav-indicator"
            transition={{ type: 'spring', stiffness: 520, damping: 38 }}
            className="w-5 h-0.5 rounded-full bg-blue-600 dark:bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.8)]"
          />
        )}
      </motion.button>
    );
  };

  return (
    <nav
      aria-label="ម៉ឺនុយទូរស័ព្ទ"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 cosmic-glass rounded-t-3xl border-t border-slate-200/80 dark:border-sky-400/20 pb-[env(safe-area-inset-bottom)] transition-colors duration-200"
    >
      <div className="grid grid-cols-5 items-center h-16 max-w-lg mx-auto px-1">
        {renderTab('today', 'ទំព័រដើម', Home)}
        {renderTab('history', 'ប្រវត្តិ', History)}

        {/* Elevated Glowing Center Add FAB */}
        <div className="flex items-center justify-center">
          <motion.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.92 }}
            transition={{ duration: 0.14 }}
            onClick={onAddEntry}
            aria-label="បន្ថែមកំណត់ត្រាវត្តមាន"
            title="បន្ថែមកំណត់ត្រាវត្តមាន"
            className="-mt-6 w-14 h-14 rounded-full cosmic-tile-active ring-4 ring-white/95 dark:ring-[#060b1b] text-white flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-sky-300"
          >
            <Plus className="w-7 h-7" strokeWidth={2.5} />
          </motion.button>
        </div>

        {renderTab('report', 'របាយការណ៍', BarChart3)}
        {renderTab('account', 'គណនី', UserCircle2)}
      </div>
    </nav>
  );
}
