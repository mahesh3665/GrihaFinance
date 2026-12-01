import { useEffect, useRef, useState } from 'react';

/**
 * Smoothly animates a numeric value from 0 (or its previous value) to `target`
 * using ease-out cubic interpolation, respecting `prefers-reduced-motion`.
 */
export function useCountUp(target: number, durationMs = 700): number {
  const [displayValue, setDisplayValue] = useState<number>(target);
  const currentValRef = useRef<number>(target);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion || durationMs <= 0) {
      currentValRef.current = target;
      setDisplayValue(target);
      return;
    }

    const startValue = currentValRef.current;
    const delta = target - startValue;

    if (delta === 0) {
      setDisplayValue(target);
      return;
    }

    let frameId = 0;
    let startTime: number | null = null;

    const step = (timestamp: number) => {
      if (startTime === null) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(1, elapsed / durationMs);
      // Ease-out cubic for natural deceleration
      const eased = 1 - Math.pow(1 - progress, 3);
      const next = Math.round(startValue + delta * eased);

      currentValRef.current = next;
      setDisplayValue(next);

      if (progress < 1) {
        frameId = window.requestAnimationFrame(step);
      } else {
        currentValRef.current = target;
        setDisplayValue(target);
      }
    };

    frameId = window.requestAnimationFrame(step);

    return () => {
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [target, durationMs]);

  return displayValue;
}
