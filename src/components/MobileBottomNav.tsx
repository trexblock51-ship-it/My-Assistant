import { BarChart3, Calendar, CalendarDays, Clock, UserCircle2 } from 'lucide-react';
import { motion } from 'motion/react';
import type { AppView } from '../types/attendance';

interface MobileBottomNavProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
}

const NAV_ITEMS: {
  key: AppView;
  label: string;
  Icon: typeof Clock;
}[] = [
  { key: 'today', label: 'ថ្ងៃនេះ', Icon: Clock },
  { key: 'history', label: 'ប្រវត្តិ', Icon: CalendarDays },
  { key: 'calendar', label: 'ប្រតិទិន', Icon: Calendar },
  { key: 'report', label: 'របាយការណ៍', Icon: BarChart3 },
  { key: 'account', label: 'គណនី', Icon: UserCircle2 },
];

export function MobileBottomNav({ activeView, onSelectView }: MobileBottomNavProps) {
  return (
    <nav
      aria-label="ម៉ឺនុយទូរស័ព្ទ"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 pb-[env(safe-area-inset-bottom)] transition-colors duration-200"
    >
      <div className="grid grid-cols-5 h-16 max-w-lg mx-auto">
        {NAV_ITEMS.map(({ key, label, Icon }) => {
          const isActive = activeView === key;
          return (
            <motion.button
              key={key}
              type="button"
              whileTap={{ scale: 0.92 }}
              transition={{ duration: 0.12 }}
              onClick={() => onSelectView(key)}
              aria-current={isActive ? 'page' : undefined}
              className={`relative min-h-[44px] flex flex-col items-center justify-center gap-1 px-0.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 ${
                isActive
                  ? 'text-blue-700 dark:text-blue-400'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
              }`}
            >
              {isActive && (
                <motion.span
                  layoutId="mobile-nav-indicator"
                  transition={{ type: 'spring', stiffness: 520, damping: 38 }}
                  className="absolute top-0 w-7 h-0.5 rounded-full bg-blue-700 dark:bg-blue-400"
                />
              )}
              <motion.span
                animate={{ y: isActive ? -1 : 0, scale: isActive ? 1.06 : 1 }}
                transition={{ duration: 0.15 }}
                className="flex items-center justify-center"
              >
                <Icon className="w-5 h-5 shrink-0" strokeWidth={isActive ? 2.25 : 1.75} />
              </motion.span>
              <span className="text-[11px] sm:text-xs font-medium leading-none whitespace-nowrap">
                {label}
              </span>
            </motion.button>
          );
        })}
      </div>
    </nav>
  );
}
