import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion, type MotionStyle } from 'framer-motion';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const ASCII_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/+-_#';
const TAMIL_SCRAMBLE = ['அ', 'ஆ', 'இ', 'உ', 'க', 'ச', 'த', 'ந', 'ப', 'ம', 'ய', 'ர', 'ல', 'வ', 'ழ', 'ற', 'ன'];

function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    return Array.from(segmenter.segment(text), (part) => part.segment);
  }
  return Array.from(text);
}

/**
 * Word-level blur-to-sharp editorial headline reveal.
 * Splitting by whitespace preserves Tamil ligatures and combining vowel marks intact.
 */
export function BlurRevealText({
  text,
  className = '',
  style,
  delayBase = 0,
}: {
  text: string;
  className?: string;
  style?: CSSProperties;
  delayBase?: number;
}) {
  const reduced = useReducedMotion();
  const words = useMemo(() => text.split(/\s+/).filter(Boolean), [text]);

  if (reduced) {
    return (
      <span className={className} style={style}>
        {text}
      </span>
    );
  }

  return (
    <span className={`inline ${className}`} style={style} aria-label={text}>
      {words.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          aria-hidden="true"
          initial={{ opacity: 0, filter: 'blur(8px)', y: 12 }}
          animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
          transition={{
            duration: 0.48,
            delay: delayBase + idx * 0.055,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="inline-block"
        >
          {word}
          {idx < words.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </span>
  );
}

/**
 * Smooth vertical slot-roll cycling between verified capability phrases.
 */
export function RotatingPhrase({
  phrases,
  intervalMs = 2800,
  className = '',
  style,
}: {
  phrases: string[];
  intervalMs?: number;
  className?: string;
  style?: CSSProperties;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    setIndex(0);
  }, [phrases]);

  useEffect(() => {
    if (reduced || phrases.length <= 1) return;
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % phrases.length);
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [phrases, intervalMs, reduced]);

  const current = phrases[index % phrases.length] ?? '';

  if (reduced) {
    return (
      <span className={className} style={style}>
        {current}
      </span>
    );
  }

  return (
    <span
      className={`relative inline-flex min-h-[1.5em] overflow-hidden align-bottom ${className}`}
      style={style}
    >
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={current}
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={{ y: '-100%', opacity: 0 }}
          transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block"
        >
          {current}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

/**
 * Subtle animated ink-sweep gradient accent text matching Terminal Rain cyan-mint palette.
 */
export function InkGradientText({
  children,
  tone = 'light',
  className = '',
  style,
}: {
  children: ReactNode;
  tone?: 'light' | 'dark';
  className?: string;
  style?: MotionStyle;
}) {
  const reduced = useReducedMotion();
  const gradient =
    tone === 'dark'
      ? 'linear-gradient(100deg, #9D7BFF 0%, #FFD6F5 38%, #c7b2ff 68%, #9D7BFF 100%)'
      : 'linear-gradient(100deg, #0b5d99 0%, #26afff 42%, #1d5b4c 72%, #0b5d99 100%)';

  return (
    <motion.span
      className={`inline-block bg-clip-text text-transparent ${className}`}
      style={{
        backgroundImage: gradient,
        backgroundSize: '220% 100%',
        ...style,
      }}
      animate={reduced ? undefined : { backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
      transition={reduced ? undefined : { duration: 7.5, repeat: Infinity, ease: 'linear' }}
    >
      {children}
    </motion.span>
  );
}

/**
 * Crisp grapheme-safe terminal typewriter readout with subtle cursor caret.
 */
export function TypewriterReadout({
  lines,
  className = '',
  style,
  typingMs = 38,
  holdMs = 2200,
}: {
  lines: string[];
  className?: string;
  style?: CSSProperties;
  typingMs?: number;
  holdMs?: number;
}) {
  const reduced = useReducedMotion();
  const [lineIdx, setLineIdx] = useState(0);
  const [charCount, setCharCount] = useState(0);

  const safeLine = lines[lineIdx % lines.length] ?? '';
  const clusters = useMemo(() => splitGraphemes(safeLine), [safeLine]);

  useEffect(() => {
    setLineIdx(0);
    setCharCount(0);
  }, [lines]);

  useEffect(() => {
    if (reduced || lines.length === 0) return;
    if (charCount < clusters.length) {
      const id = window.setTimeout(() => setCharCount((c) => c + 1), typingMs);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => {
      setCharCount(0);
      setLineIdx((prev) => (prev + 1) % lines.length);
    }, holdMs);
    return () => window.clearTimeout(id);
  }, [charCount, clusters.length, lines.length, typingMs, holdMs, reduced]);

  const displayed = reduced ? safeLine : clusters.slice(0, charCount).join('');

  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`} style={style}>
      <span className="text-[#9D7BFF]" aria-hidden="true">
        $
      </span>
      <span className="sr-only">{safeLine}</span>
      <span aria-hidden="true">{displayed}</span>
      <span
        aria-hidden="true"
        className={`inline-block h-[1em] w-[2px] bg-[#FFD6F5] ${reduced ? 'opacity-60' : 'animate-pulse'}`}
      />
    </span>
  );
}

/**
 * Clean rolling number tick for strictly factual array counts on the page.
 */
export function MetricTick({
  value,
  label,
  className = '',
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(reduced ? value : 0);

  useEffect(() => {
    if (reduced) {
      setShown(value);
      return;
    }
    setShown(0);
    let current = 0;
    const stepMs = Math.max(40, Math.round(480 / Math.max(1, value)));
    const id = window.setInterval(() => {
      current += 1;
      setShown(Math.min(value, current));
      if (current >= value) window.clearInterval(id);
    }, stepMs);
    return () => window.clearInterval(id);
  }, [value, reduced]);

  return (
    <div className={className}>
      <span className="block font-mono text-2xl font-bold tabular-nums text-[#FFD6F5] sm:text-3xl">
        {String(shown).padStart(2, '0')}
      </span>
      <span className="mt-1 block text-[0.64rem] uppercase tracking-[0.14em] text-[#a99ec2]">
        {label}
      </span>
    </div>
  );
}

/**
 * Grapheme-safe scramble reveal supporting both English and Tamil scripts
 * without splitting Tamil combining vowel/virama marks.
 */
export function TamilAwareScramble({
  text,
  lang = 'en',
  className = '',
  speedMs = 26,
  trigger = 'mount',
}: {
  text: string;
  lang?: 'en' | 'ta';
  className?: string;
  speedMs?: number;
  trigger?: 'mount' | 'hover';
}) {
  const reduced = useReducedMotion();
  const [output, setOutput] = useState(text);
  const [runKey, setRunKey] = useState(trigger === 'mount' ? 1 : 0);

  useEffect(() => {
    setOutput(text);
    if (trigger === 'mount') setRunKey((k) => k + 1);
  }, [text, lang, trigger]);

  useEffect(() => {
    if (reduced || runKey === 0) {
      setOutput(text);
      return;
    }

    const clusters = splitGraphemes(text);
    const pool = lang === 'ta' ? TAMIL_SCRAMBLE : ASCII_GLYPHS.split('');
    let step = 0;
    const total = clusters.length;
    const timer = window.setInterval(() => {
      step += 1;
      const next = clusters
        .map((cluster, idx) => {
          if (/[\s·/\-.,:;—]/.test(cluster)) return cluster;
          if (idx < step) return cluster;
          return pool[(step + idx * 5) % pool.length];
        })
        .join('');
      setOutput(next);
      if (step >= total) {
        window.clearInterval(timer);
        setOutput(text);
      }
    }, speedMs);

    return () => window.clearInterval(timer);
  }, [text, lang, speedMs, runKey, reduced]);

  return (
    <span
      className={`inline-block ${className}`}
      onMouseEnter={trigger === 'hover' ? () => setRunKey((k) => k + 1) : undefined}
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">{output}</span>
    </span>
  );
}
