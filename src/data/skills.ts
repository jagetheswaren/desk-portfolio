export interface SkillSticker {
  id: string;
  label: string;
  icon: string;
  category: 'language' | 'framework' | 'ai' | 'tooling';
  tilt: number;
}

export interface AntiGravityNode {
  id: string;
  code: string;
  title: string;
  summary: string;
  workflowSteps: string[];
  linkedRepos: string[]; // slugs from src/data/projects.ts
}

/**
 * Single source of truth for desk sticker chips (used on / and /about).
 */
export const deskSkills: SkillSticker[] = [
  { id: 'python', label: 'Python', icon: '/icons/python-color.svg', category: 'language', tilt: -6 },
  { id: 'typescript', label: 'TypeScript', icon: '/icons/typescript-color.svg', category: 'language', tilt: 4 },
  { id: 'react', label: 'React', icon: '/icons/react-color.svg', category: 'framework', tilt: -3 },
  { id: 'nodejs', label: 'Node.js', icon: '/icons/nodejs-color.svg', category: 'framework', tilt: 5 },
  { id: 'threejs', label: 'Three.js', icon: '/icons/threejs-color.svg', category: 'framework', tilt: -5 },
  { id: 'git', label: 'Git', icon: '/icons/git-color.svg', category: 'tooling', tilt: 3 },
];

export const extendedSkills: SkillSticker[] = [
  ...deskSkills,
  { id: 'javascript', label: 'JavaScript', icon: '/icons/javascript-color.svg', category: 'language', tilt: -2 },
  { id: 'pytorch', label: 'PyTorch', icon: '/icons/pytorch-color.svg', category: 'ai', tilt: 4 },
  { id: 'fastapi', label: 'FastAPI', icon: '/icons/fastapi-color.svg', category: 'framework', tilt: -4 },
  { id: 'docker', label: 'Docker', icon: '/icons/docker-color.svg', category: 'tooling', tilt: 3 },
  { id: 'postgresql', label: 'PostgreSQL', icon: '/icons/postgresql-color.svg', category: 'tooling', tilt: -3 },
  { id: 'vscode', label: 'VS Code', icon: '/icons/vscode-color.svg', category: 'tooling', tilt: 2 },
];

/**
 * Core Featured Capability — Gemini Anti-Gravity Architecture.
 * Edit arrays below to add new agentic workflows or case-study links.
 */
export const geminiAntiGravityNodes: AntiGravityNode[] = [
  {
    id: 'agentic-orchestration',
    code: 'AG-01',
    title: 'Agentic Planning & Multi-Step Execution',
    summary:
      'Structuring autonomous task decomposition, tool-use loops, and explicit verification gates inside Gemini Anti-Gravity so complex builds ship cleanly end-to-end.',
    workflowSteps: ['Audit codebase & constraints', 'Draft plan artifact', 'Execute edits in parallel', 'Verify build + browser'],
    linkedRepos: ['neurocore', 'nexora-ops'],
  },
  {
    id: 'design-engineering',
    code: 'AG-02',
    title: 'Design-to-Code & Multimodal Systems',
    summary:
      'Translating visual references, studio portraits, and tactile physical aesthetics into strict CSS token architectures, responsive layouts, and GPU-composited motion.',
    workflowSteps: ['Inspect visual references', 'Author scoped theme tokens', 'Generate & compress assets', 'Audit contrast & viewports'],
    linkedRepos: ['playforge', 'transform2shape'],
  },
  {
    id: 'autonomous-qa',
    code: 'AG-03',
    title: 'Browser QA, Debugging & Perf Loops',
    summary:
      'Pairing Chrome DevTools verification, Lighthouse CLI profiling, and automated visual checks to diagnose real layout bugs, TBT bottlenecks, and contrast regressions.',
    workflowSteps: ['Capture live console & DOM', 'Profile frame times & TBT', 'Apply targeted fixes', 'Re-verify before commit'],
    linkedRepos: ['ai-code-review-assistant', 'tidewatch'],
  },
  {
    id: 'rag-tooling',
    code: 'AG-04',
    title: 'Applied AI, RAG & Developer Tooling',
    summary:
      'Building real-world LLM pipelines combining static analysis, multi-provider fallbacks (Groq / Ollama / Gemini), structured schemas, and document Q&A workflows.',
    workflowSteps: ['Ingest & clean source data', 'Validate typed schemas', 'Orchestrate fallback models', 'Surface grounded UI outputs'],
    linkedRepos: ['pulseworks-ai', 'hacksync-ai'],
  },
];
