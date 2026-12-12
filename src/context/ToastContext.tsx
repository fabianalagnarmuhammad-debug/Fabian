import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X } from 'lucide-react';

export type ToastVariant = 'success' | 'info' | 'warning' | 'error';

export interface ToastInput {
  type: ToastVariant;
  title: string;
  description?: string;
  durationMs?: number;
}

interface ToastItem extends ToastInput {
  id: string;
  durationMs: number;
}

interface ToastContextValue {
  showToast: (input: ToastInput) => void;
  success: (title: string, description?: string) => void;
  info: (title: string, description?: string) => void;
  warning: (title: string, description?: string) => void;
  error: (title: string, description?: string) => void;
  dismissToast: (id: string) => void;
}

const DEFAULT_DURATION_MS = 3200;
const MAX_TOASTS = 3;

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<
  ToastVariant,
  {
    iconWrap: string;
    bar: string;
    border: string;
    Icon: typeof CheckCircle2;
  }
> = {
  success: {
    iconWrap:
      'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border border-emerald-500/25',
    bar: 'bg-gradient-to-r from-emerald-500 to-teal-400',
    border: 'border-emerald-400/35 dark:border-emerald-400/25',
    Icon: CheckCircle2,
  },
  info: {
    iconWrap:
      'bg-sky-500/15 text-sky-600 dark:text-sky-300 border border-sky-500/25',
    bar: 'bg-gradient-to-r from-sky-500 to-cyan-400',
    border: 'border-sky-400/35 dark:border-sky-400/25',
    Icon: Info,
  },
  warning: {
    iconWrap:
      'bg-amber-500/15 text-amber-600 dark:text-amber-300 border border-amber-500/25',
    bar: 'bg-gradient-to-r from-amber-500 to-orange-400',
    border: 'border-amber-400/40 dark:border-amber-400/25',
    Icon: AlertTriangle,
  },
  error: {
    iconWrap:
      'bg-red-500/15 text-red-600 dark:text-red-300 border border-red-500/25',
    bar: 'bg-gradient-to-r from-red-500 to-rose-400',
    border: 'border-red-400/40 dark:border-red-400/25',
    Icon: AlertCircle,
  },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    ({ type, title, description, durationMs = DEFAULT_DURATION_MS }: ToastInput) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const entry: ToastItem = { id, type, title, description, durationMs };

      setToasts((prev) => {
        const next = [...prev, entry];
        if (next.length > MAX_TOASTS) {
          const removed = next.shift();
          if (removed) {
            const oldTimer = timersRef.current.get(removed.id);
            if (oldTimer !== undefined) {
              window.clearTimeout(oldTimer);
              timersRef.current.delete(removed.id);
            }
          }
        }
        return next;
      });

      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, durationMs);
      timersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
      timers.clear();
    };
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      showToast,
      success: (title, description) => showToast({ type: 'success', title, description }),
      info: (title, description) => showToast({ type: 'info', title, description }),
      warning: (title, description) => showToast({ type: 'warning', title, description }),
      error: (title, description) => showToast({ type: 'error', title, description }),
      dismissToast,
    }),
    [showToast, dismissToast]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}

      {/* Bottom Glassmorphism Toast Stack (centered on mobile, bottom-right on desktop) */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 sm:left-auto sm:translate-x-0 sm:right-5 z-[95] flex flex-col-reverse gap-2.5 w-[calc(100vw-1.75rem)] max-w-[356px] pointer-events-none"
      >
        <AnimatePresence initial={false}>
          {toasts.map((item) => {
            const style = VARIANT_STYLES[item.type];
            const Icon = style.Icon;
            return (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, y: 22, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 14, scale: 0.96 }}
                transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
                role="status"
                className={`pointer-events-auto relative overflow-hidden rounded-[16px] ios-glass-modal ${style.border} px-3.5 py-3 shadow-xl`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 mt-0.5 ${style.iconWrap}`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0 pr-1">
                    <p className="text-[13px] font-semibold text-slate-900 dark:text-white leading-snug">
                      {item.title}
                    </p>
                    {item.description && (
                      <p className="mt-0.5 text-[11.5px] text-slate-600 dark:text-slate-300 leading-relaxed truncate">
                        {item.description}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismissToast(item.id)}
                    aria-label="Dismiss notification"
                    className="w-6 h-6 rounded-[8px] flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-slate-100 hover:bg-slate-200/60 dark:hover:bg-slate-700/60 shrink-0 active:scale-[0.95] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Subtle bottom auto-dismiss progress bar */}
                <div className="absolute bottom-0 left-0 right-0 h-[3px] bg-slate-200/50 dark:bg-slate-800/60">
                  <div
                    className={`h-full w-full toast-progress-bar ${style.bar}`}
                    style={
                      {
                        '--toast-duration': `${item.durationMs}ms`,
                      } as React.CSSProperties
                    }
                  />
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
