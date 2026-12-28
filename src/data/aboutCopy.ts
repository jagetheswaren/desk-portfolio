export interface AboutPillar {
  code: string;
  label: string;
  title: string;
  summary: string;
  filterUrl: string;
}

export interface AboutNodeCopy {
  id: string;
  title: string;
  summary: string;
  workflowSteps: string[];
}

export interface AboutEduCopy {
  id: string;
  date: string;
  title: string;
  organization: string;
  location: string;
}

/**
 * Strictly factual English copy for /about.
 * Derived directly from src/data/profile.ts, src/data/skills.ts, and src/data/experience.ts.
 */
export const ABOUT_COPY = {
  metaTitle: 'About — Jagetheswaren K.',
  metaDesc:
    'Profile, verified education, technical stack, and Gemini Anti-Gravity engineering workflows of Jagetheswaren K.',
  issueEyebrow: 'ISSUE 03 · PROFILE & CAPABILITIES',
  headlineLead: 'Building practical software with',
  headlineAccent: 'print-level care.',
  focusPrefix: 'Focus',
  rotatingFocus: [
    'AI & Data Science',
    'Full-Stack Web Systems',
    'Real-Time 3D Experiences',
    'Developer & Agentic Tooling',
  ],
  terminalLines: [
    'whoami --role="Software Developer"',
    'study --degree="B.Tech AI & Data Science · SECE"',
    'origin --place="Pollachi, Tamil Nadu, India"',
    'status --open="internships · AI builds · collaborations"',
  ],
  body: 'I am Jagetheswaren K., a second-year B.Tech AI & Data Science student at Sri Eshwar College of Engineering, Coimbatore (Expected 2029), with hands-on internship exposure in web and application development and a focus on full-stack systems, applied AI, and real-time 3D.',
  quote:
    'Good software feels like a well-made physical object — clear edges, honest weight, nothing wasted.',
  primaryCta: 'Explore Archive →',
  secondaryCta: 'Get in touch',
  cardRole: 'B.Tech AI & Data Science',
  cardStats: [
    { value: 'SECE', label: 'College' },
    { value: 'AI & DS', label: 'Focus' },
    { value: 'TN, IN', label: 'Location' },
  ] as [
    { value: string; label: string },
    { value: string; label: string },
    { value: string; label: string },
  ],
  cardPrimaryLabel: 'Get in touch',
  cardSecondaryLabel: 'View GitHub profile',
  metricLabels: {
    pillars: 'Disciplines',
    tools: 'Stack Tools',
    workflows: 'AG Nodes',
    education: 'Edu Stages',
  },
  pillarsEyebrow: 'DISCIPLINES',
  pillarsHeading: 'Where I build across the stack',
  pillars: [
    {
      code: '01',
      label: 'APPLIED AI',
      title: 'AI Tools & Pipelines',
      summary:
        'Grounded LLM workflows, static code review assistants, and multi-provider fallback systems.',
      filterUrl: '/work?q=AI',
    },
    {
      code: '02',
      label: 'WEB PLATFORMS',
      title: 'Frontend & Architecture',
      summary:
        'Type-safe React interfaces, design token systems, and accessible responsive layouts.',
      filterUrl: '/work?tech=TypeScript',
    },
    {
      code: '03',
      label: 'BACKEND SYSTEMS',
      title: 'APIs & Data Flows',
      summary:
        'Structured schemas, FastAPI & Node.js services, and reliable server-side validation.',
      filterUrl: '/work?tech=Python',
    },
    {
      code: '04',
      label: 'INTERACTIVE 3D',
      title: 'Three.js & Motion',
      summary:
        'Real-time WebGL scenes, tactile physical metaphors, and 60fps scroll choreography.',
      filterUrl: '/work?q=3D',
    },
  ] as AboutPillar[],
  agEyebrow: 'CORE FEATURED SKILL',
  agHeading: 'Gemini Anti-Gravity Workflows',
  agHint: 'Select a node to inspect process',
  agActiveLabel: 'Active Specification',
  agLinkedLabel: 'Linked Repositories',
  agNodes: [
    {
      id: 'agentic-orchestration',
      title: 'Agentic Planning & Multi-Step Execution',
      summary:
        'Structuring autonomous task decomposition, tool-use loops, and explicit verification gates inside Gemini Anti-Gravity so complex builds ship cleanly end-to-end.',
      workflowSteps: [
        'Audit codebase & constraints',
        'Draft plan artifact',
        'Execute edits in parallel',
        'Verify build + browser',
      ],
    },
    {
      id: 'design-engineering',
      title: 'Design-to-Code & Multimodal Systems',
      summary:
        'Translating visual references, studio portraits, and tactile physical aesthetics into strict CSS token architectures, responsive layouts, and GPU-composited motion.',
      workflowSteps: [
        'Inspect visual references',
        'Author scoped theme tokens',
        'Generate & compress assets',
        'Audit contrast & viewports',
      ],
    },
    {
      id: 'autonomous-qa',
      title: 'Browser QA, Debugging & Perf Loops',
      summary:
        'Pairing Chrome DevTools verification, Lighthouse CLI profiling, and automated visual checks to diagnose real layout bugs, TBT bottlenecks, and contrast regressions.',
      workflowSteps: [
        'Capture live console & DOM',
        'Profile frame times & TBT',
        'Apply targeted fixes',
        'Re-verify before commit',
      ],
    },
    {
      id: 'rag-tooling',
      title: 'Applied AI, RAG & Developer Tooling',
      summary:
        'Building real-world LLM pipelines combining static analysis, multi-provider fallbacks (Groq / Ollama / Gemini), structured schemas, and document Q&A workflows.',
      workflowSteps: [
        'Ingest & clean source data',
        'Validate typed schemas',
        'Orchestrate fallback models',
        'Surface grounded UI outputs',
      ],
    },
  ] as AboutNodeCopy[],
  workspaceEyebrow: 'THE WORKSPACE',
  workspaceHeading: 'Tools & Technical Stack',
  workspaceBody:
    'Languages, frameworks, and tools used across my public GitHub builds and 3D web experiments.',
  eduHeading: 'Education',
  eduEyebrow: 'VERIFIED ACADEMIC RECORD',
  education: [
    {
      id: 'sece-btech',
      date: 'EXPECTED 2029',
      title: 'B.E./B.Tech. in Artificial Intelligence & Data Science',
      organization: 'Sri Eshwar College of Engineering',
      location: 'Coimbatore, Tamil Nadu',
    },
    {
      id: 'pa-diploma',
      date: 'DIPLOMA',
      title: 'Diploma in Computer Science and Engineering',
      organization: 'P.A. Polytechnic College',
      location: 'Pollachi, Tamil Nadu',
    },
    {
      id: 'pkd-school',
      date: 'SCHOOL',
      title: 'Matric Higher Secondary School (SSLC: 235/500)',
      organization: 'P.K.D. Matric Higher Secondary School',
      location: 'Pollachi, Tamil Nadu',
    },
  ] as AboutEduCopy[],
  colophonTitle: 'Typography & Backdrop',
  colophonBody:
    'Set in Instrument Serif and Plus Jakarta Sans over default layered Terminal Rain (half-width katakana, digits, and A–F hex in #9D7BFF / #FFD6F5 on #0A0A0A).',
};
