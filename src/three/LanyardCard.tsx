import { useEffect, useState } from 'react';
import { Lanyard } from '@/components/react-bits/Lanyard';
import { buildBadgeArtworkUrls, type BadgeArtworkUrls } from '@/utils/badgeArtwork';

export interface LanyardCardProps {
  dropped: boolean;
  flipped: boolean;
  onToggleFlip: () => void;
  onPlaySound?: (sound: 'click' | 'peel' | 'badgeSwish', intensity?: number) => void;
  onContextLost?: () => void;
  className?: string;
}

/**
 * Portfolio adapter around the React Bits pure-Three.js <Lanyard /> component
 * (XPBD rope solver, procedural weave & PVC grain normal maps, bevelled clamp & ring).
 * Removes the heavy 2 MB Rapier WASM bundle from Scene 3 while preserving real drag,
 * stretch, throw, click-to-flip, breeze sway, keyboard control sync, and WebGL fallback.
 */
export function LanyardCard({
  dropped,
  flipped,
  onToggleFlip,
  onPlaySound,
  onContextLost,
  className = '',
}: LanyardCardProps) {
  const [artwork, setArtwork] = useState<BadgeArtworkUrls | null>(null);

  useEffect(() => {
    let cancelled = false;
    void buildBadgeArtworkUrls().then((urls) => {
      if (!cancelled) setArtwork(urls);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  if (!dropped || !artwork) {
    return null;
  }

  return (
    <div
      className={`h-full w-full ${className}`}
      style={{
        filter: 'drop-shadow(14px 26px 24px rgba(5, 10, 28, 0.44))',
      }}
    >
      <Lanyard
        frontImage={artwork.frontUrl}
        backImage={artwork.backUrl}
        strapImage={artwork.strapUrl}
        cardColor="#e8e4dc"
        orientation="portrait"
        finish="glossy"
        cornerRadius={0.22}
        size={0.44}
        anchor="left"
        strapLength={0.28}
        strapWidth={0.68}
        metal="silver"
        gravity={0.95}
        damping={0.62}
        elasticity={0.5}
        breeze={0.38}
        interactive
        intro
        flipped={flipped}
        onFlipToggle={onToggleFlip}
        onClickSound={() => onPlaySound?.('click')}
        onContextLost={onContextLost}
      />
    </div>
  );
}

export default LanyardCard;
