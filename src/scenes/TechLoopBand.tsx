import { LogoLoop, type LogoItem } from '@/components/react-bits/LogoLoop';

function iconNode(src: string) {
  return (
    <img
      src={src}
      alt=""
      width={32}
      height={32}
      decoding="async"
      draggable={false}
      className="block h-[30px] w-[30px] shrink-0 object-contain"
    />
  );
}

const STACK_LOGOS: LogoItem[] = [
  { node: iconNode('/icons/python-color.svg'), title: 'Python', href: 'https://www.python.org', hoverColor: '#3776ab' },
  { node: iconNode('/icons/typescript-color.svg'), title: 'TypeScript', href: 'https://www.typescriptlang.org', hoverColor: '#3178c6' },
  { node: iconNode('/icons/react-color.svg'), title: 'React', href: 'https://react.dev', hoverColor: '#0891b2' },
  { node: iconNode('/icons/threejs-color.svg'), title: 'Three.js', href: 'https://threejs.org', hoverColor: '#0b0b0f' },
  { node: iconNode('/icons/nodejs-color.svg'), title: 'Node.js', href: 'https://nodejs.org', hoverColor: '#3c873a' },
  { node: iconNode('/icons/vite.svg'), title: 'Vite', href: 'https://vite.dev', hoverColor: '#646cff' },
  { node: iconNode('/icons/tailwindcss.svg'), title: 'Tailwind CSS', href: 'https://tailwindcss.com', hoverColor: '#0284c7' },
  { node: iconNode('/icons/javascript-color.svg'), title: 'JavaScript', href: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript', hoverColor: '#0b0b0f' },
  { node: iconNode('/icons/pytorch-color.svg'), title: 'PyTorch', href: 'https://pytorch.org', hoverColor: '#ee4c2c' },
  { node: iconNode('/icons/fastapi-color.svg'), title: 'FastAPI', href: 'https://fastapi.tiangolo.com', hoverColor: '#009688' },
  { node: iconNode('/icons/docker-color.svg'), title: 'Docker', href: 'https://www.docker.com', hoverColor: '#2496ed' },
  { node: iconNode('/icons/postgresql-color.svg'), title: 'PostgreSQL', href: 'https://www.postgresql.org', hoverColor: '#336791' },
  { node: iconNode('/icons/git-color.svg'), title: 'Git', href: 'https://git-scm.com', hoverColor: '#f05032' },
  { node: iconNode('/icons/github.svg'), title: 'GitHub', href: 'https://github.com/jagetheswaren', hoverColor: '#0b0b0f' },
];

/**
 * Compact, label-free React Bits <LogoLoop /> strip sitting cleanly on the site's
 * off-white paper surface between the hero tear and the blue cutting mat desk.
 */
export function TechLoopBand() {
  return (
    <section
      id="scene-stack-band"
      aria-label="Core technologies and tools"
      className="relative z-[2] w-full overflow-x-clip border-y border-[var(--color-ink)]/10 bg-[var(--color-paper)] py-4 sm:py-5"
    >
      <LogoLoop
        logos={STACK_LOGOS}
        speed={100}
        direction="left"
        logoHeight={30}
        gap={44}
        hoverSpeed={0}
        scaleOnHover={false}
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
      />
    </section>
  );
}
