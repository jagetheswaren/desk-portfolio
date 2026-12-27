import { SoundToggle } from '@/components/SoundToggle';
import { SectionNav } from '@/components/SectionNav';
import { LoaderScene } from '@/scenes/Loader';
import { MailPaperScene } from '@/scenes/MailPaper';
import { TearScene } from '@/scenes/Tear';
import { AboutDeskScene } from '@/scenes/AboutDesk';
import { ProjectsStackScene } from '@/scenes/ProjectsStack';
import { TimelineScene } from '@/scenes/Timeline';
import { ScannerScene } from '@/scenes/Scanner';
import { ContactScene } from '@/scenes/Contact';

export function HomePage() {
  return (
    <main className="relative w-full overflow-x-clip">
      <SectionNav />
      <SoundToggle />

      <LoaderScene />
      <MailPaperScene />
      <TearScene />
      <AboutDeskScene />
      <ProjectsStackScene />
      <TimelineScene />
      <ScannerScene />
      <ContactScene />
    </main>
  );
}
