export interface SocialLink {
  id: 'email' | 'linkedin' | 'github' | 'instagram' | 'x';
  label: string;
  href: string;
  handle: string;
  isConfigured: boolean;
}

export const profile = {
  name: 'Jagetheswaren K.',
  shortName: 'JK',
  role: 'Software Developer',
  focus: 'AI & Data Science',
  college: 'Sri Eshwar College of Engineering',
  location: 'Pollachi, Tamil Nadu, India',
  degree: 'B.Tech AI & Data Science',
  email: 'jagetheswaren@gmail.com',
  phone: '+91 6382180313',
  phoneHref: 'tel:+916382180313',
  availability: 'Open for software engineering internships, AI builds & collaborations',
  githubUsername: 'jagetheswaren',
  /** Contact hub URL encoded into the ID card back QR code. */
  contactHubUrl: 'https://github.com/jagetheswaren',
  heroFactsLeft: ['Jagetheswaren K.', 'Software Developer'],
  heroFactsRight: ['AI & Data Science', 'Sri Eshwar College of Engineering', 'Tamil Nadu, India'],
  aboutHeading: 'I build software systems, AI tools, and interactive experiments.',
  aboutBody:
    'I am Jagetheswaren K., a B.Tech AI & Data Science student at Sri Eshwar College of Engineering in Tamil Nadu. I enjoy taking ideas from rough sketches to working software—across web platforms, backend systems, applied AI, and real-time 3D.',
  resumePath: '/images/resume.pdf',
  socials: [
    {
      id: 'email',
      label: 'Email',
      href: 'mailto:jagetheswaren@gmail.com',
      handle: 'jagetheswaren@gmail.com',
      isConfigured: true,
    },
    {
      id: 'linkedin',
      label: 'LinkedIn',
      href: 'https://www.linkedin.com/in/jagetheswaren-k',
      handle: 'in/jagetheswaren-k',
      isConfigured: true,
    },
    {
      id: 'github',
      label: 'GitHub',
      href: 'https://github.com/jagetheswaren',
      handle: '@jagetheswaren',
      isConfigured: true,
    },
    {
      id: 'instagram',
      label: 'Instagram',
      href: 'https://www.instagram.com/jagethex.__/',
      handle: '@jagethex.__',
      isConfigured: true,
    },
    {
      id: 'x',
      label: 'X',
      href: 'https://x.com/',
      handle: 'Set handle in profile.ts',
      isConfigured: false,
    },
  ] satisfies SocialLink[],
} as const;
