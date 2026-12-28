import { useEffect, useState } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_#';

export interface DecryptedTextProps {
  text: string;
  className?: string;
  speedMs?: number;
  trigger?: 'mount' | 'hover';
}

/**
 * Editorial monospace scramble-to-real reveal (vendored React Bits primitive).
 * Skips scramble entirely under prefers-reduced-motion.
 */
export function DecryptedText({
  text,
  className = '',
  speedMs = 24,
  trigger = 'mount',
}: DecryptedTextProps) {
  const reducedMotion = useReducedMotion();
  const [output, setOutput] = useState(text);
  const [runKey, setRunKey] = useState(trigger === 'mount' ? 1 : 0);

  useEffect(() => {
    if (reducedMotion || runKey === 0) {
      setOutput(text);
      return;
    }

    let step = 0;
    const total = text.length;
    const timer = window.setInterval(() => {
      step += 1;
      const next = text
        .split('')
        .map((ch, idx) => {
          if (ch === ' ' || ch === '·' || ch === '/' || ch === '-' || ch === '.') return ch;
          if (idx < step) return ch;
          return GLYPHS[(step + idx * 7) % GLYPHS.length];
        })
        .join('');
      setOutput(next);
      if (step >= total) {
        window.clearInterval(timer);
        setOutput(text);
      }
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [text, speedMs, runKey, reducedMotion]);

  return (
    <span
      className={`inline-block align-top ${className}`}
      onMouseEnter={trigger === 'hover' ? () => setRunKey((k) => k + 1) : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{output}</span>
    </span>
  );
}
