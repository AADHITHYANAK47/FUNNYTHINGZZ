import { useEffect, useState } from 'react';

interface Props {
  value: number | null | undefined;
  formatter?: (val: number) => string;
  unavailableLabel?: string;
}

export function AnimatedCounter({
  value,
  formatter = (v) => v.toLocaleString('en-IN'),
  unavailableLabel = 'Data unavailable',
}: Props) {
  const [displayValue, setDisplayValue] = useState<number>(value ?? 0);

  useEffect(() => {
    if (value === null || value === undefined) return;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplayValue(value);
      return;
    }

    const duration = 650;
    const start = performance.now();
    const initial = 0;
    let frameId = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(initial + (value - initial) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  if (value === null || value === undefined) {
    return <span className="text-slate-400">{unavailableLabel}</span>;
  }

  return <span>{formatter(displayValue)}</span>;
}
