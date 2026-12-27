import generated from './projects.generated.json';

export interface ProjectLanguageShare {
  name: string;
  bytes: number;
  percent: number;
}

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
}

/**
 * Hand-edited overrides — edit here to reorder, rename, add screenshots,
 * refine descriptions, or hide non-project repos without touching components.
 */
const OVERRIDES: Partial<Record<string, Partial<ProjectItem>>> = {
  // Meta / non-project repos hidden from the folder stack by default
  jagetheswaren: { hidden: true },
  resume: { hidden: true },

  // Phase 4 flagship showcase placed first so it sits on top of the folder stack
  'ai-code-review-assistant': {
    name: 'IntelliReview AI',
    problem:
      'A modern full-stack developer intelligence platform combining static code analysis, machine learning severity classification, and multi-provider generative AI (Groq with Ollama fallback) to audit Python source code and automate GitHub pull request reviews.',
    order: 0,
  },
  'pulseworks-ai': {
    problem:
      'Secure full-stack MERN team collaboration platform with RBAC, real-time Socket.IO chat and notifications, Cloudinary attachments, and Gemini AI summarization with PDF Q&A.',
    order: 1,
  },
  'nexora-ops': { order: 2 },
  'vel-studio-web': { order: 3 },
  bloodbank: { order: 4 },
  playforge: {
    problem:
      'A modular gaming ecosystem built around an independent, reusable TypeScript game engine, declarative SDK, 13 playable games, Classic Hangman plugin, AI Game Studio 2.0, and GitHub Game Remix Engine.',
    order: 5,
  },
  'lunar-habitat-environmental-control': { order: 6 },
  neurocore: { order: 7 },
  transform2shape: {
    problem:
      'Transform2Shape turns a single object photograph into a cleaned, real-size 3D mesh (GLB, OBJ, STL) ready to inspect in the browser or slice for 3D printing. It combines a 4-stage pipeline (Photo Coach - Generate - Mesh Doctor - Output) on FastAPI with a Digital Turntable Studio frontend in React and Three.js.',
    order: 8,
  },
  'hacksync-ai': {
    problem:
      'AI-powered MERN stack hackathon management platform integrating Gemini AI, Cloudinary media handling, real-time Socket.IO updates, and LiveKit rooms.',
    order: 9,
  },
  'border-safety-alert-system': { order: 10 },
  tidewatch: {
    problem:
      '3D browser beach-rescue game and god simulator with optional webcam motion controls, mobile QR controller, Socket.IO multiplayer sync, AI director, and optional ESP32 hardware adapter.',
    order: 11,
  },
  'livemorph-ai': { order: 12 },
  popai: {
    problem: 'Public repository on GitHub — details and documentation are hosted directly in the source repo.',
    order: 13,
  },
  'online-event-ai': { order: 14 },
  'full-stack-internship': {
    problem:
      'Hands-on full-stack learning portfolio covering React, Node.js, MongoDB, PulseWorks AI, and Gemini + Pinecone RAG projects.',
    order: 15,
  },
  springbootapp: { order: 16 },
};

const rawItems = generated as ProjectItem[];

export const allProjects: ProjectItem[] = rawItems.map((item) => ({
  ...item,
  ...(OVERRIDES[item.slug] ?? {}),
}));

/**
 * Visible, ordered project list rendered in Scene 4 (ProjectsStack) and Next-Project navigation.
 */
export const projects: ProjectItem[] = allProjects
  .filter((item) => !item.hidden)
  .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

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
