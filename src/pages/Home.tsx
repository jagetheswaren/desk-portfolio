import { useAudio } from '@/hooks/useAudio';
import { LoaderScene } from '@/scenes/Loader';
import { MailPaperScene } from '@/scenes/MailPaper';
import { TearScene } from '@/scenes/Tear';
import { AboutDeskScene } from '@/scenes/AboutDesk';
import { ProjectsStackScene } from '@/scenes/ProjectsStack';
import { TimelineScene } from '@/scenes/Timeline';
import { ScannerScene } from '@/scenes/Scanner';
import { ContactScene } from '@/scenes/Contact';

export function HomePage() {
  const { muted, toggleMute } = useAudio();

  return (
    <main className="relative w-full overflow-x-clip">
      <button
        type="button"
        onClick={toggleMute}
        aria-pressed={!muted}
        aria-label={muted ? 'Unmute desk sound effects' : 'Mute desk sound effects'}
        className="font-mono-label fixed right-5 top-5 z-[var(--z-hud)] cursor-pointer border border-[var(--color-ink)] bg-[var(--color-paper)] px-3 py-1.5 text-[length:var(--fs-xs)] text-[var(--color-ink)] shadow-[var(--shadow-paper-low)] transition-transform duration-150 active:translate-y-0.5"
      >
        {muted ? 'SOUND: OFF' : 'SOUND: ON'}
      </button>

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
