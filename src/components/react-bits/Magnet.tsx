import { useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { motionPresets } from '@/lib/motion/presets';

export interface MagnetProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Spring-driven magnetic hover wrapper (vendored React Bits primitive).
 * Automatically neutral on touch / prefers-reduced-motion.
 */
export function Magnet({ children, strength = 0.24, className = '' }: MagnetProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const reducedMotion = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (reducedMotion || e.pointerType === 'touch' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({
      x: Math.max(-10, Math.min(10, dx * strength)),
      y: Math.max(-8, Math.min(8, dy * strength)),
    });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      animate={{ x: offset.x, y: offset.y }}
      transition={motionPresets.tactilePress}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
