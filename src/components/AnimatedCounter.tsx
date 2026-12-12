import { useEffect, useRef, useState } from 'react';

interface AnimatedCounterProps {
  value: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  durationMs?: number;
  delayMs?: number;
  useGrouping?: boolean;
  /** Skip count-up animation and show final value immediately (e.g., after first-load animation already ran). */
  skipAnimation?: boolean;
  /** Start counting immediately on mount (default true) instead of waiting solely for IntersectionObserver. */
  triggerOnMount?: boolean;
  className?: string;
}

export function AnimatedCounter({
  value,
  decimals = 0,
  suffix = '',
  prefix = '',
  durationMs = 1400,
  delayMs = 0,
  useGrouping = true,
  skipAnimation = false,
  triggerOnMount = true,
  className = '',
}: AnimatedCounterProps) {
  const [displayValue, setDisplayValue] = useState<number>(() => (skipAnimation ? value : 0));
  const [phase, setPhase] = useState<'idle' | 'counting' | 'done'>(() =>
    skipAnimation ? 'done' : 'idle'
  );
  const [shouldStart, setShouldStart] = useState<boolean>(() => skipAnimation || triggerOnMount);
  const spanRef = useRef<HTMLSpanElement | null>(null);
  const frameRef = useRef<number | null>(null);
  const delayTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (skipAnimation || triggerOnMount) {
      setShouldStart(true);
      return;
    }

    const el = spanRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShouldStart(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldStart(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [skipAnimation, triggerOnMount]);

  useEffect(() => {
    if (!shouldStart) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (skipAnimation || prefersReducedMotion) {
      setDisplayValue(value);
      setPhase('done');
      return;
    }

    setDisplayValue(0);
    setPhase('idle');
    let startTime: number | null = null;
    const isSmallInt = decimals === 0 && value > 0 && value <= 12;

    const step = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
        setPhase('counting');
      }
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);

      if (progress >= 1) {
        setDisplayValue(value);
        setPhase('done');
        frameRef.current = null;
        return;
      }

      if (isSmallInt) {
        // Rhythmic ease-out-quad for small integers so each increment (0→1→2→...→N) is clearly perceptible
        const eased = 1 - Math.pow(1 - progress, 2);
        const nextVal = progress < 0.94 ? Math.floor(value * eased) : value;
        setDisplayValue(nextVal);
      } else {
        // Smooth ease-out-quart for decimals (e.g. 3.52) and larger counts (e.g. 52, 100+)
        const eased = 1 - Math.pow(1 - progress, 4);
        setDisplayValue(value * eased);
      }

      frameRef.current = window.requestAnimationFrame(step);
    };

    const startAnimation = () => {
      frameRef.current = window.requestAnimationFrame(step);
    };

    if (delayMs > 0) {
      delayTimerRef.current = window.setTimeout(startAnimation, delayMs);
    } else {
      startAnimation();
    }

    return () => {
      if (delayTimerRef.current !== null) {
        window.clearTimeout(delayTimerRef.current);
        delayTimerRef.current = null;
      }
      if (frameRef.current !== null) {
        window.cancelAnimationFrame(frameRef.current);
        frameRef.current = null;
      }
    };
  }, [shouldStart, value, decimals, durationMs, delayMs, skipAnimation]);

  const rounded =
    decimals > 0 ? Number(displayValue.toFixed(decimals)) : Math.round(displayValue);
  const formatted = useGrouping
    ? rounded.toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      })
    : decimals > 0
      ? rounded.toFixed(decimals)
      : String(rounded);

  const phaseClass =
    phase === 'counting'
      ? 'text-sky-700 dark:text-sky-300 transition-colors duration-200'
      : phase === 'done' && !skipAnimation
        ? 'counter-pop-settle transition-colors duration-300'
        : '';

  return (
    <span ref={spanRef} className={`tabular-nums inline-block ${phaseClass} ${className}`.trim()}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}
