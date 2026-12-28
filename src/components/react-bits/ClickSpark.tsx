import { useCallback, useState, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface Spark {
  id: number;
  x: number;
  y: number;
}

export interface ClickSparkProps {
  children: ReactNode;
  color?: string;
  className?: string;
}

/**
 * Restrained ink-tick micro-burst on tactile clicks/copies (vendored React Bits primitive).
 */
export function ClickSpark({ children, color = 'currentColor', className = '' }: ClickSparkProps) {
  const reducedMotion = useReducedMotion();
  const [sparks, setSparks] = useState<Spark[]>([]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (reducedMotion) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const id = Date.now() + Math.random();
      setSparks((prev) => [
        ...prev.slice(-3),
        { id, x: e.clientX - rect.left, y: e.clientY - rect.top },
      ]);
      window.setTimeout(() => {
        setSparks((prev) => prev.filter((s) => s.id !== id));
      }, 420);
    },
    [reducedMotion],
  );

  return (
    <div onPointerDown={handlePointerDown} className={`relative inline-block ${className}`}>
      {children}
      <AnimatePresence>
        {sparks.map((spark) => (
          <span
            key={spark.id}
            aria-hidden="true"
            style={{ left: spark.x, top: spark.y }}
            className="pointer-events-none absolute z-30 h-0 w-0"
          >
            {[0, 60, 120, 180, 240, 300].map((deg) => {
              const rad = (deg * Math.PI) / 180;
              return (
                <motion.span
                  key={deg}
                  initial={{ x: 0, y: 0, opacity: 0.9, scale: 1 }}
                  animate={{
                    x: Math.cos(rad) * 18,
                    y: Math.sin(rad) * 18,
                    opacity: 0,
                    scale: 0.4,
                  }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                  style={{ backgroundColor: color }}
                  className="absolute -left-[2px] -top-[2px] block h-[3px] w-[3px] rounded-full"
                />
              );
            })}
          </span>
        ))}
      </AnimatePresence>
    </div>
  );
}
