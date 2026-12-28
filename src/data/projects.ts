import generated from './projects.generated.json';

export interface ProjectLanguageShare {
  name: string;
  bytes: number;
  percent: number;
}

export type ProjectTier = 'featured' | 'engineering' | 'archive';

export interface ProjectItem {
  slug: string;
  name: string;
  repoName: string;
  description: string;
  problem: string;
  features: string[];
  topics: string[];
  languages: ProjectLanguageShare[];
  githubUrl: string;
  liveUrl?: string;
  screenshotUrl?: string;
  hasReadme?: boolean;
  pushedAt?: string;
  stars?: number;
  hidden?: boolean;
  order?: number;
  tier: ProjectTier;
}

/**
 * Hand-edited overrides — edit here to reorder, rename, set tier,
 * add screenshots, refine descriptions, or hide non-project repos.
 */
const OVERRIDES: Partial<Record<string, Partial<ProjectItem>>> = {
  // Meta / non-project repos hidden from the folder stack by default
  jagetheswaren: { hidden: true },
  resume: { hidden: true },

  // --- Tier 1: Featured Flagship Projects ---
  playforge: {
    name: 'PLAYFORGE',
    tier: 'featured',
    problem:
      'A modular gaming ecosystem built around an independent, reusable TypeScript game engine, declarative SDK, 13 playable games, Classic Hangman plugin, AI Game Studio 2.0, and GitHub Game Remix Engine.',
    order: 0,
  },
  neurocore: {
    name: 'NEUROCORE',
    tier: 'featured',
    // Clear self-referencing GitHub URL so "LIVE DEMOS" counts only actual hosted demos
    liveUrl: undefined,
    order: 1,
  },
  tidewatch: {
    name: 'TideWatch',
    tier: 'featured',
    problem:
      '3D browser beach-rescue game and god simulator with optional webcam motion controls, mobile QR controller, Socket.IO multiplayer sync, AI director, and optional ESP32 hardware adapter.',
    order: 2,
  },
  'hacksync-ai': {
    name: 'HackSync AI',
    tier: 'featured',
    problem:
      'AI-powered MERN stack hackathon management platform integrating Gemini AI, Cloudinary media handling, real-time Socket.IO updates, and LiveKit rooms.',
    order: 3,
  },

  // --- Tier 2: Engineering Projects ---
  'ai-code-review-assistant': {
    name: 'IntelliReview AI',
    tier: 'engineering',
    problem:
      'A modern full-stack developer intelligence platform combining static code analysis, machine learning severity classification, and multi-provider generative AI (Groq with Ollama fallback) to audit Python source code and automate GitHub pull request reviews.',
    order: 4,
  },
  'border-safety-alert-system': {
    name: 'Border Safety Alert System',
    tier: 'engineering',
    order: 5,
  },
  'nexora-ops': {
    name: 'Nexora Ops',
    tier: 'engineering',
    order: 6,
  },
  transform2shape: {
    name: 'Transform2Shape',
    tier: 'engineering',
    problem:
      'Transform2Shape turns a single object photograph into a cleaned, real-size 3D mesh (GLB, OBJ, STL) ready to inspect in the browser or slice for 3D printing. It combines a 4-stage pipeline (Photo Coach - Generate - Mesh Doctor - Output) on FastAPI with a Digital Turntable Studio frontend in React and Three.js.',
    order: 7,
  },
  'pulseworks-ai': {
    name: 'PulseWorks AI',
    tier: 'engineering',
    problem:
      'Secure full-stack MERN team collaboration platform with RBAC, real-time Socket.IO chat and notifications, Cloudinary attachments, and Gemini AI summarization with PDF Q&A.',
    order: 8,
  },

  // --- Tier 3: Archive ---
  'vel-studio-web': { tier: 'archive', order: 9 },
  bloodbank: {
    description:
      'Medical inventory management system for regional blood centers, hospital transfusion departments, and voluntary donor registries.',
    tier: 'archive',
    order: 10,
  },
  'lunar-habitat-environmental-control': { tier: 'archive', order: 11 },
  'livemorph-ai': { tier: 'archive', order: 12 },
  popai: {
    tier: 'archive',
    problem:
      'Public repository on GitHub — details and documentation are hosted directly in the source repo.',
    order: 13,
  },
  'online-event-ai': { tier: 'archive', order: 14 },
  'full-stack-internship': {
    tier: 'archive',
    problem:
      'Hands-on full-stack learning portfolio covering React, Node.js, MongoDB, PulseWorks AI, and Gemini + Pinecone RAG projects.',
    order: 15,
  },
  springbootapp: {
    description:
      'Project LEAP Spring Boot task manager featuring both a responsive Thymeleaf web interface and a REST API.',
    tier: 'archive',
    order: 16,
  },
};

const rawItems = generated as Array<Omit<ProjectItem, 'tier'>>;

export const allProjects: ProjectItem[] = rawItems.map((item) => ({
  ...item,
  tier: 'archive',
  ...(OVERRIDES[item.slug] ?? {}),
}));

/**
 * Visible, tier-ordered project list rendered in Scene 4 (ProjectsStack) and Next-Project navigation.
 */
export const projects: ProjectItem[] = allProjects
  .filter((item) => !item.hidden)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

export const featuredProjects: ProjectItem[] = projects.filter((p) => p.tier === 'featured');

export function getProjectBySlug(slug: string | undefined): ProjectItem | undefined {
  if (!slug) return undefined;
  return allProjects.find((p) => p.slug === slug);
}

export function getNextProject(slug: string | undefined): ProjectItem | undefined {
  if (!slug || projects.length === 0) return undefined;
  const idx = projects.findIndex((p) => p.slug === slug);
  if (idx === -1) return projects[0];
  return projects[(idx + 1) % projects.length];
}
