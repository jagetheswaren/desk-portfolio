import { LogoLoop, type LogoItem } from '@/components/react-bits/LogoLoop';

function iconNode(src: string, invert = false) {
  return (
    <img
      src={src}
      alt=""
      width={36}
      height={36}
      decoding="async"
      draggable={false}
      className={`block h-[34px] w-[34px] shrink-0 object-contain${invert ? ' invert' : ''}`}
    />
  );
}

const STACK_LOGOS: LogoItem[] = [
  { node: iconNode('/icons/python-color.svg'), title: 'Python', href: 'https://www.python.org', hoverColor: '#4b8bbe' },
  { node: iconNode('/icons/typescript-color.svg'), title: 'TypeScript', href: 'https://www.typescriptlang.org', hoverColor: '#3178c6' },
  { node: iconNode('/icons/react-color.svg'), title: 'React', href: 'https://react.dev', hoverColor: '#61dafb' },
  { node: iconNode('/icons/threejs-color.svg', true), title: 'Three.js', href: 'https://threejs.org', hoverColor: '#ffffff' },
  { node: iconNode('/icons/nodejs-color.svg'), title: 'Node.js', href: 'https://nodejs.org', hoverColor: '#68a063' },
  { node: iconNode('/icons/vite.svg'), title: 'Vite', href: 'https://vite.dev', hoverColor: '#8b92ff' },
  { node: iconNode('/icons/tailwindcss.svg'), title: 'Tailwind CSS', href: 'https://tailwindcss.com', hoverColor: '#38bdf8' },
  { node: iconNode('/icons/javascript-color.svg'), title: 'JavaScript', href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', hoverColor: '#f7df1e' },
  { node: iconNode('/icons/pytorch-color.svg'), title: 'PyTorch', href: 'https://pytorch.org', hoverColor: '#ee4c2c' },
  { node: iconNode('/icons/fastapi-color.svg'), title: 'FastAPI', href: 'https://fastapi.tiangolo.com', hoverColor: '#26a69a' },
  { node: iconNode('/icons/docker-color.svg'), title: 'Docker', href: 'https://www.docker.com', hoverColor: '#2496ed' },
  { node: iconNode('/icons/postgresql-color.svg'), title: 'PostgreSQL', href: 'https://www.postgresql.org', hoverColor: '#6c9be0' },
  { node: iconNode('/icons/git-color.svg'), title: 'Git', href: 'https://git-scm.com', hoverColor: '#f05032' },
  { node: iconNode('/icons/github.svg', true), title: 'GitHub', href: 'https://github.com/jagetheswaren', hoverColor: '#ffffff' },
];

/**
 * Editorial breathing-space band bridging the torn hero paper and the blue cutting mat desk.
 * Uses the React Bits <LogoLoop /> with drag/fling physics, hover dock magnification,
 * subtle scroll-velocity boost, and locally bundled SVG icons (zero external CDN requests).
 */
export function TechLoopBand() {
  return (
    <section
      id="scene-stack-band"
      aria-label="Core stack and tooling"
      className="relative z-[2] w-full overflow-x-clip border-y border-white/10 bg-[#0d0d12] py-12 text-[#f4f1ea] sm:py-16 md:py-20"
      style={{
        backgroundImage: 'radial-gradient(rgba(244, 241, 234, 0.08) 1px, transparent 1px)',
        backgroundSize: '20px 20px',
      }}
    >
      <div className="mx-auto mb-7 flex max-w-[1380px] flex-wrap items-center justify-between gap-2 px-6 sm:mb-9 sm:px-10">
        <span className="font-mono-label flex items-center gap-2.5 text-[0.64rem] font-semibold tracking-[0.18em] text-[#f4f1ea]/80">
          <span aria-hidden="true" className="inline-block h-2 w-2 bg-[var(--accent-hero)]" />
          CORE STACK &amp; TOOLING
        </span>
        <span className="font-mono-label hidden text-[0.6rem] tracking-[0.16em] text-[#f4f1ea]/45 sm:inline">
          DRAG · HOVER · SCROLL
        </span>
      </div>

      <LogoLoop
        logos={STACK_LOGOS}
        speed={90}
        direction="left"
        logoHeight={40}
        gap={56}
        hoverSpeed={0}
        scaleOnHover
        layout="line"
        bend={0.5}
        focus={0}
        magnify={0}
        tiltX={0}
        tiltY={0}
        labels="none"
        muted={0}
        fadeOut
        fadeOutWidth={0.12}
        scrollBoost={0}
        step={false}
        draggable
        intro
        ariaLabel="Core technologies and tools"
        className="text-[#f4f1ea]"
      />
    </section>
  );
}
