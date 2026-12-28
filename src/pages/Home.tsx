import { useEffect } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RouteMeta } from '@/components/RouteMeta';
import { SoundToggle } from '@/components/SoundToggle';
import { SectionNav } from '@/components/SectionNav';
import { LoaderScene } from '@/scenes/Loader';
import { MailPaperScene } from '@/scenes/MailPaper';
import { TearScene } from '@/scenes/Tear';
import { TechLoopBand } from '@/scenes/TechLoopBand';
import { AboutDeskScene } from '@/scenes/AboutDesk';
import { ProjectsStackScene } from '@/scenes/ProjectsStack';
import { TimelineScene } from '@/scenes/Timeline';
import { ScannerScene } from '@/scenes/Scanner';
import { ContactScene } from '@/scenes/Contact';

export function HomePage() {
  // Single batched ScrollTrigger refresh after all scenes mount and fonts settle
  useEffect(() => {
    let active = true;
    const id = window.requestAnimationFrame(() => {
      void document.fonts?.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });
    });
    return () => {
      active = false;
      window.cancelAnimationFrame(id);
    };
  }, []);

  return (
    <main className="relative w-full overflow-x-clip">
      <RouteMeta
        title="Jagetheswaren K. — Software Developer & AI/DS"
        description="Handmade desk portfolio of Jagetheswaren K., Software Developer and B.Tech AI & Data Science student at Sri Eshwar College of Engineering, Tamil Nadu."
      />
      <SectionNav />
      <SoundToggle />

      <LoaderScene />
      <MailPaperScene />
      <TearScene />
      <TechLoopBand />
      <AboutDeskScene />
      <ProjectsStackScene />
      <TimelineScene />
      <ScannerScene />
      <ContactScene />
    </main>
  );
}
