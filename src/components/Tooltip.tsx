import {
  cloneElement,
  FocusEvent,
  isValidElement,
  MouseEvent as ReactMouseEvent,
  PointerEvent as ReactPointerEvent,
  ReactElement,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';

export type TooltipSide = 'top' | 'bottom' | 'left' | 'right';

interface TooltipProps {
  content: ReactNode;
  shortcut?: string;
  side?: TooltipSide;
  delayMs?: number;
  disabled?: boolean;
  children: ReactElement<Record<string, unknown>>;
}

interface Coords {
  top: number;
  left: number;
  resolvedSide: TooltipSide;
}

const GAP = 8;
const VIEWPORT_PADDING = 10;

export function Tooltip({
  content,
  shortcut,
  side = 'top',
  delayMs = 240,
  disabled = false,
  children,
}: TooltipProps) {
  const tooltipId = useId();
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<Coords | null>(null);

  const triggerElRef = useRef<HTMLElement | null>(null);
  const openTimerRef = useRef<number | null>(null);
  const isTouchRef = useRef(false);

  const clearTimer = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
  }, []);

  const hideImmediately = useCallback(() => {
    clearTimer();
    setOpen(false);
  }, [clearTimer]);

  const computePosition = useCallback(
    (el: HTMLElement): Coords => {
      const rect = el.getBoundingClientRect();
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      let resolvedSide: TooltipSide = side;
      if (side === 'top' && rect.top < 48) resolvedSide = 'bottom';
      else if (side === 'bottom' && vh - rect.bottom < 48) resolvedSide = 'top';
      else if (side === 'right' && vw - rect.right < 140) resolvedSide = 'top';
      else if (side === 'left' && rect.left < 140) resolvedSide = 'right';

      let top = 0;
      let left = 0;

      if (resolvedSide === 'top') {
        top = rect.top - GAP;
        left = rect.left + rect.width / 2;
      } else if (resolvedSide === 'bottom') {
        top = rect.bottom + GAP;
        left = rect.left + rect.width / 2;
      } else if (resolvedSide === 'right') {
        top = rect.top + rect.height / 2;
        left = rect.right + GAP;
      } else {
        top = rect.top + rect.height / 2;
        left = rect.left - GAP;
      }

      // Clamp horizontally for top/bottom placements so tooltip stays inside viewport
      if (resolvedSide === 'top' || resolvedSide === 'bottom') {
        left = Math.max(VIEWPORT_PADDING + 64, Math.min(vw - VIEWPORT_PADDING - 64, left));
      } else {
        top = Math.max(VIEWPORT_PADDING + 16, Math.min(vh - VIEWPORT_PADDING - 16, top));
      }

      return { top, left, resolvedSide };
    },
    [side]
  );

  const scheduleOpen = useCallback(
    (el: HTMLElement | null, customDelay: number) => {
      if (disabled || !content || !el || isTouchRef.current) return;
      triggerElRef.current = el;
      clearTimer();
      openTimerRef.current = window.setTimeout(() => {
        if (!triggerElRef.current || !document.contains(triggerElRef.current)) return;
        setCoords(computePosition(triggerElRef.current));
        setOpen(true);
      }, customDelay);
    },
    [disabled, content, clearTimer, computePosition]
  );

  useEffect(() => {
    return () => clearTimer();
  }, [clearTimer]);

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') hideImmediately();
    };
    const handleViewportChange = () => hideImmediately();

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleViewportChange, { passive: true, capture: true });
    window.addEventListener('resize', handleViewportChange, { passive: true });
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleViewportChange, { capture: true });
      window.removeEventListener('resize', handleViewportChange);
    };
  }, [open, hideImmediately]);

  if (!isValidElement(children) || disabled || !content) {
    return children;
  }

  const childProps = children.props as Record<string, unknown>;

  const composeHandler = <E,>(
    existing: unknown,
    ours: (event: E) => void
  ): ((event: E) => void) => {
    return (event: E) => {
      if (typeof existing === 'function') {
        (existing as (ev: E) => void)(event);
      }
      ours(event);
    };
  };

  const enhancedChild = cloneElement(children, {
    'aria-describedby': open
      ? [childProps['aria-describedby'], tooltipId].filter(Boolean).join(' ')
      : childProps['aria-describedby'],
    onPointerDown: composeHandler<ReactPointerEvent<HTMLElement>>(
      childProps.onPointerDown,
      (e) => {
        if (e.pointerType === 'touch') {
          isTouchRef.current = true;
        }
        hideImmediately();
      }
    ),
    onMouseEnter: composeHandler<ReactMouseEvent<HTMLElement>>(
      childProps.onMouseEnter,
      (e) => {
        isTouchRef.current = false;
        scheduleOpen(e.currentTarget, delayMs);
      }
    ),
    onMouseLeave: composeHandler<ReactMouseEvent<HTMLElement>>(
      childProps.onMouseLeave,
      () => {
        hideImmediately();
      }
    ),
    onFocus: composeHandler<FocusEvent<HTMLElement>>(
      childProps.onFocus,
      (e) => {
        if (e.currentTarget.matches(':focus-visible')) {
          isTouchRef.current = false;
          scheduleOpen(e.currentTarget, 90);
        }
      }
    ),
    onBlur: composeHandler<FocusEvent<HTMLElement>>(
      childProps.onBlur,
      () => {
        hideImmediately();
      }
    ),
  });

  const getTransformOriginAndOffset = (resolved: TooltipSide) => {
    switch (resolved) {
      case 'top':
        return {
          anchorClass: '-translate-x-1/2 -translate-y-full',
          initial: { opacity: 0, y: 3, scale: 0.97 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: 2, scale: 0.98 },
        };
      case 'bottom':
        return {
          anchorClass: '-translate-x-1/2',
          initial: { opacity: 0, y: -3, scale: 0.97 },
          animate: { opacity: 1, y: 0, scale: 1 },
          exit: { opacity: 0, y: -2, scale: 0.98 },
        };
      case 'right':
        return {
          anchorClass: '-translate-y-1/2',
          initial: { opacity: 0, x: -4, scale: 0.97 },
          animate: { opacity: 1, x: 0, scale: 1 },
          exit: { opacity: 0, x: -2, scale: 0.98 },
        };
      case 'left':
        return {
          anchorClass: '-translate-x-full -translate-y-1/2',
          initial: { opacity: 0, x: 4, scale: 0.97 },
          animate: { opacity: 1, x: 0, scale: 1 },
          exit: { opacity: 0, x: 2, scale: 0.98 },
        };
    }
  };

  return (
    <>
      {enhancedChild}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {open && coords && (
              <div
                style={{ top: coords.top, left: coords.left }}
                className={`fixed z-[70] pointer-events-none ${
                  getTransformOriginAndOffset(coords.resolvedSide).anchorClass
                }`}
              >
                <motion.div
                  id={tooltipId}
                  role="tooltip"
                  initial={getTransformOriginAndOffset(coords.resolvedSide).initial}
                  animate={getTransformOriginAndOffset(coords.resolvedSide).animate}
                  exit={getTransformOriginAndOffset(coords.resolvedSide).exit}
                  transition={{
                    duration: open ? 0.11 : 0.08,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                  className="inline-flex items-center gap-1.5 max-w-[240px] px-2.5 py-1 rounded-[10px] bg-slate-900/85 dark:bg-white/90 text-white dark:text-slate-950 border border-white/20 dark:border-white/70 shadow-[0_10px_24px_-6px_rgba(15,23,42,0.34)] backdrop-blur-md text-[11px] font-medium leading-tight whitespace-nowrap"
                >
                  <span className="truncate">{content}</span>
                  {shortcut && (
                    <kbd className="inline-flex items-center justify-center min-w-[16px] h-4 px-1 text-[10px] font-mono font-semibold rounded bg-white/14 dark:bg-[#08131E]/12 text-sky-200 dark:text-sky-800">
                      {shortcut}
                    </kbd>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </>
  );
}
