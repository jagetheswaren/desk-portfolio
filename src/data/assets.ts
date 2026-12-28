/**
 * Typed central registry of locally bundled visual & 3D assets.
 * Every referenced file is guaranteed to exist inside /public.
 */
export const ASSETS = {
  portraits: {
    heroCutout: '/images/hero-portrait-clean.webp',
    ogBanner: '/images/og-image.jpg',
    darkStudio: '/images/portrait-dark.jpg',
    aboutEditorial: {
      w640: '/assets/portraits/about-editorial-640.webp',
      w1280: '/assets/portraits/about-editorial-1280.webp',
    },
    workMono: {
      w640: '/assets/portraits/work-mono-640.webp',
      w1280: '/assets/portraits/work-mono-1280.webp',
    },
    workStreet: '/assets/portraits/work-street.webp',
    workStreetAvatar: '/assets/portraits/work-street-avatar.webp',
    aboutStudioAi: {
      w640: '/assets/portraits/about-studio-ai-640.webp',
      w1280: '/assets/portraits/about-studio-ai-1280.webp',
    },
    contactEditorialAi: {
      w640: '/assets/portraits/contact-editorial-ai-640.webp',
      w1280: '/assets/portraits/contact-editorial-ai-1280.webp',
    },
  },
  hardware: {
    deskSetup: {
      w640: '/assets/hardware/desk-setup-640.webp',
      w1280: '/assets/hardware/desk-setup-1280.webp',
      w1920: '/assets/hardware/desk-setup-1920.webp',
    },
  },
  lanyard: {
    front: '/images/id-front-card.webp',
    back: '/images/id-back-card.webp',
  },
  textures: {
    crumpledColor: '/textures/paper-crumpled-color.jpg',
    kraftColor: '/textures/paper-kraft-color.jpg',
    tornEdgeSlip: '/textures/torn-edge-slip.png',
  },
} as const;
