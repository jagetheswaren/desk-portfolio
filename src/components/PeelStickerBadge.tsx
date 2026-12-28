import { StickerPeel, type StickerFinish } from '@/components/react-bits/StickerPeel';

export interface PeelStickerBadgeProps {
  src: string;
  alt: string;
  width?: number;
  rotate?: number;
  finish?: StickerFinish;
  peelDirection?: number;
  /** Optional zone dimensions bounding how far the sticker can be dragged/thrown. */
  zoneClassName?: string;
  /** Positioning classes applied to the outer container (e.g. "hidden lg:block left-6 bottom-12"). */
  className?: string;
}

/**
 * Reusable interactive die-cut StickerPeel zone positioned cleanly in open margins.
 * Keeps pointer-events disabled on the transparent box so underlying links remain clickable.
 */
export function PeelStickerBadge({
  src,
  alt,
  width = 160,
  rotate = -8,
  finish = 'matte',
  peelDirection = 0,
  zoneClassName = 'h-[230px] w-[250px]',
  className = '',
}: PeelStickerBadgeProps) {
  return (
    <div
      data-sticker-zone={alt}
      className={`pointer-events-none select-none ${zoneClassName} ${className}`.trim()}
    >
      <StickerPeel
        imageSrc={src}
        alt={alt}
        width={width}
        finish={finish}
        peelBackHoverPct={25}
        peelBackActivePct={40}
        rotate={rotate}
        peelDirection={peelDirection}
        curlRadius={12}
        backColor="#d4d4d8"
        lightingIntensity={0.5}
        shadowIntensity={0.6}
        followPointer
        swing={1.4}
        friction={0.12}
        bounce={0.85}
        draggable
        intro
      />
    </div>
  );
}
