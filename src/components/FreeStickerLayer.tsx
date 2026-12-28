import { StickerPeel } from '@/components/react-bits/StickerPeel';
import type { FreeStickerPlacement } from '@/data/stickers';

interface FreeStickerLayerProps {
  stickers: FreeStickerPlacement[];
  /** Optional scope key (e.g. route slug) so stickers re-mount and fly in cleanly per page. */
  scopeKey?: string;
  /** Stacking layer inside its enclosing scene/page container. */
  zClassName?: string;
  /** Optional responsive visibility utility (defaults to desktop/lg so stickers never crowd mobile). */
  visibilityClassName?: string;
}

/**
 * Full-scene / full-page sticker arena.
 * Every StickerPeel inside is a DIRECT child of this `absolute inset-0` layer, so each sticker
 * can be peeled, swung, flung, and dragged freely ANYWHERE inside that single scene/page while
 * strictly bouncing off its 4 boundaries — never escaping into another scene or route.
 */
export function FreeStickerLayer({
  stickers,
  scopeKey = 'scene',
  zClassName = 'z-[26]',
  visibilityClassName = 'hidden lg:block',
}: FreeStickerLayerProps) {
  return (
    <div
      data-free-sticker-arena="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${zClassName} ${visibilityClassName}`}
    >
      {stickers.map((item, idx) => (
        <StickerPeel
          key={`${scopeKey}-${item.sticker.id}-${idx}`}
          imageSrc={item.sticker.src}
          alt={item.sticker.alt}
          width={item.width ?? item.sticker.defaultWidth}
          rotate={item.rotate ?? item.sticker.defaultRotate}
          finish={item.finish ?? item.sticker.finish}
          anchor={item.anchor}
          flyFrom={item.flyFrom}
          flyDelay={item.flyDelay ?? idx * 0.1}
          flyDuration={item.flyDuration ?? 0.95}
          peelBackHoverPct={25}
          peelBackActivePct={40}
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
      ))}
    </div>
  );
}
