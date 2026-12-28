export type AboutLang = 'en' | 'ta';

export interface BilingualPillar {
  code: string;
  label: string;
  title: string;
  summary: string;
  filterUrl: string;
}

export interface BilingualNodeCopy {
  id: string;
  title: string;
  summary: string;
  workflowSteps: string[];
}

export interface BilingualEduCopy {
  id: string;
  date: string;
  title: string;
  organization: string;
  location: string;
}

export interface AboutLocaleCopy {
  metaTitle: string;
  metaDesc: string;
  issueEyebrow: string;
  bilingualBadge: string;
  headline: string;
  focusPrefix: string;
  rotatingFocus: string[];
  body: string;
  quote: string;
  primaryCta: string;
  secondaryCta: string;
  rainCaption: string;
  terminalLines: string[];
  metricLabels: {
    pillars: string;
    tools: string;
    workflows: string;
    education: string;
  };
  rainControls: {
    burst: string;
    pause: string;
    resume: string;
    bulletTime: string;
    hint: string;
  };
  cardRole: string;
  cardStats: [
    { value: string; label: string },
    { value: string; label: string },
    { value: string; label: string },
  ];
  cardPrimaryLabel: string;
  cardSecondaryLabel: string;
  locationStamp: string;
  pillarsEyebrow: string;
  pillarsHeading: string;
  pillars: BilingualPillar[];
  agEyebrow: string;
  agHeading: string;
  agHint: string;
  agActiveLabel: string;
  agLinkedLabel: string;
  agNodes: BilingualNodeCopy[];
  workspaceEyebrow: string;
  workspaceHeading: string;
  workspaceBody: string;
  eduHeading: string;
  eduEyebrow: string;
  education: BilingualEduCopy[];
  colophonTitle: string;
  colophonBody: string;
}

/**
 * Strictly factual English + Tamil copy for /about only.
 * Derived directly from src/data/profile.ts, src/data/skills.ts, and src/data/experience.ts.
 */
export const ABOUT_COPY: Record<AboutLang, AboutLocaleCopy> = {
  en: {
    metaTitle: 'About — Jagetheswaren K.',
    metaDesc:
      'Bilingual English & Tamil profile, verified education, technical stack, and Gemini Anti-Gravity engineering workflows of Jagetheswaren K.',
    issueEyebrow: 'ISSUE 03 · PROFILE & CAPABILITIES',
    bilingualBadge: 'ஜெகதீஸ்வரன் · பொள்ளாச்சி, தமிழ்நாடு',
    headline: 'Building practical software with print-level care.',
    focusPrefix: 'Focus',
    rotatingFocus: [
      'AI & Data Science',
      'Full-Stack Web Systems',
      'Real-Time 3D Experiences',
      'Developer & Agentic Tooling',
    ],
    body: 'I am Jagetheswaren K., a B.Tech AI & Data Science student at Sri Eshwar College of Engineering in Tamil Nadu. I enjoy taking ideas from rough sketches to working software—across web platforms, backend systems, applied AI, and real-time 3D.',
    quote:
      'Good software feels like a well-made physical object — clear edges, honest weight, nothing wasted.',
    primaryCta: 'Explore Archive →',
    secondaryCta: 'Get in touch',
    rainCaption: 'TAMIL SCRIPT · TERMINAL RAIN / GLOW ON #0A0A0A',
    terminalLines: [
      'whoami --role="Software Developer"',
      'study --degree="B.Tech AI & Data Science · SECE"',
      'origin --place="Pollachi, Tamil Nadu, India"',
      'status --open="internships · AI builds · collaborations"',
    ],
    metricLabels: {
      pillars: 'Disciplines',
      tools: 'Stack Tools',
      workflows: 'AG Nodes',
      education: 'Edu Stages',
    },
    rainControls: {
      burst: 'Burst',
      pause: 'Pause',
      resume: 'Resume',
      bulletTime: 'Bullet Time',
      hint: 'Click open space for cascade · Hover slows time',
    },
    cardRole: 'B.Tech AI & Data Science',
    cardStats: [
      { value: 'SECE', label: 'College' },
      { value: 'AI & DS', label: 'Focus' },
      { value: 'TN, IN', label: 'Location' },
    ],
    cardPrimaryLabel: 'Get in touch',
    cardSecondaryLabel: 'View GitHub profile',
    locationStamp: 'POLLACHI · TAMIL NADU · INDIA',
    pillarsEyebrow: 'DISCIPLINES',
    pillarsHeading: 'Where I build across the stack',
    pillars: [
      {
        code: '01',
        label: 'APPLIED AI',
        title: 'AI Tools & Pipelines',
        summary: 'Grounded LLM workflows, static code review assistants, and multi-provider fallback systems.',
        filterUrl: '/work?q=AI',
      },
      {
        code: '02',
        label: 'WEB PLATFORMS',
        title: 'Frontend & Architecture',
        summary: 'Type-safe React interfaces, design token systems, and accessible responsive layouts.',
        filterUrl: '/work?tech=TypeScript',
      },
      {
        code: '03',
        label: 'BACKEND SYSTEMS',
        title: 'APIs & Data Flows',
        summary: 'Structured schemas, FastAPI & Node.js services, and reliable server-side validation.',
        filterUrl: '/work?tech=Python',
      },
      {
        code: '04',
        label: 'INTERACTIVE 3D',
        title: 'Three.js & Motion',
        summary: 'Real-time WebGL scenes, tactile physical metaphors, and 60fps scroll choreography.',
        filterUrl: '/work?q=3D',
      },
    ],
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
    ],
    workspaceEyebrow: 'THE WORKSPACE',
    workspaceHeading: 'Tools & Technical Stack',
    workspaceBody:
      'Languages, frameworks, and tools used across my public GitHub builds and 3D web experiments.',
    eduHeading: 'Education',
    eduEyebrow: 'VERIFIED ACADEMIC RECORD',
    education: [
      {
        id: 'sece-btech',
        date: 'PRESENT',
        title: 'B.Tech in Artificial Intelligence & Data Science',
        organization: 'Sri Eshwar College of Engineering',
        location: 'Tamil Nadu',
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
        title: 'Matric Higher Secondary School',
        organization: 'P.K.D Matric Higher Secondary School',
        location: 'Pollachi, Tamil Nadu',
      },
    ],
    colophonTitle: 'Typographic Rain Note',
    colophonBody:
      'Streams of Tamil vowels and consonants fall in layered columns (#26afff trails, #E8FFF0 lead glyphs) over obsidian #0A0A0A. Auto-switches to glow mode on dark surfaces and renders a static frame for reduced-motion preferences.',
  },

  ta: {
    metaTitle: 'என்னைப் பற்றி — ஜெகதீஸ்வரன் கே.',
    metaDesc:
      'ஜெகதீஸ்வரன் கே. அவர்களின் சுயவிவரம், கல்வித் தகுதிகள், தொழில்நுட்பக் கருவிகள் மற்றும் Gemini Anti-Gravity பணிமுறைகள்.',
    issueEyebrow: 'இதழ் 03 · சுயவிவரம் & திறன்கள்',
    bilingualBadge: 'Jagetheswaren K. · Pollachi, Tamil Nadu',
    headline: 'நேர்த்தியான வடிவமைப்புடன், பயனுள்ள மென்பொருளை உருவாக்குகிறேன்.',
    focusPrefix: 'துறை கவனம்',
    rotatingFocus: [
      'செயற்கை நுண்ணறிவு & தரவு அறிவியல்',
      'முழு-அடுக்கு இணைய அமைப்புகள்',
      'நிகழ்நேர 3D இணைய அனுபவங்கள்',
      'மேம்பாட்டாளர் & AI கருவிகள்',
    ],
    body: 'நான் ஜெகதீஸ்வரன் கே., தமிழ்நாட்டின் ஸ்ரீ ஈஸ்வர் பொறியியல் கல்லூரியில் B.Tech செயற்கை நுண்ணறிவு மற்றும் தரவு அறிவியல் (AI & Data Science) பயின்று வருகிறேன். இணைய தளங்கள், பின்தள அமைப்புகள், பயன்பாட்டு AI மற்றும் நிகழ்நேர 3D என ஒரு எளிய யோசனையை முழுமையாகச் செயல்படும் மென்பொருளாக மாற்றுவதை விரும்புகிறேன்.',
    quote:
      'நல்ல மென்பொருள் என்பது கையால் நேர்த்தியாகச் செய்யப்பட்ட ஒரு பொருளைப் போல — தெளிவான வடிவம், தேவையற்றது எதுவுமில்லை.',
    primaryCta: 'திட்டங்களைக் காண்க →',
    secondaryCta: 'தொடர்பு கொள்ள',
    rainCaption: 'தமிழ் எழுத்துக்கள் · டெர்மினல் மழை (#0A0A0A)',
    terminalLines: [
      'whoami --பணி="மென்பொருள் மேம்பாட்டாளர்"',
      'study --பட்டம்="B.Tech AI & தரவு அறிவியல் · SECE"',
      'origin --இடம்="பொள்ளாச்சி, தமிழ்நாடு, இந்தியா"',
      'status --நிலை="வாய்ப்புகள் & AI இணைப்பணிகளுக்குத் தயார்"',
    ],
    metricLabels: {
      pillars: 'பணிப் பிரிவுகள்',
      tools: 'கருவிகள்',
      workflows: 'பணிமுறைகள்',
      education: 'கல்வி நிலைகள்',
    },
    rainControls: {
      burst: 'மழை அலை',
      pause: 'நிறுத்து',
      resume: 'தொடர்',
      bulletTime: 'மெதுவாக்கம்',
      hint: 'காலி இடத்தைக் கிளிக் செய்க · சுட்டியுடன் நேரம் மெதுவாகும்',
    },
    cardRole: 'B.Tech AI & தரவு அறிவியல்',
    cardStats: [
      { value: 'SECE', label: 'கல்லூரி' },
      { value: 'AI & DS', label: 'துறை' },
      { value: 'TN, IN', label: 'இடம்' },
    ],
    cardPrimaryLabel: 'தொடர்பு கொள்ள',
    cardSecondaryLabel: 'GitHub சுயவிவரம்',
    locationStamp: 'பொள்ளாச்சி · தமிழ்நாடு · இந்தியா',
    pillarsEyebrow: 'பணித் துறைகள்',
    pillarsHeading: 'நான் உருவாக்கும் முக்கியப் பிரிவுகள்',
    pillars: [
      {
        code: '01',
        label: 'பயன்பாட்டு AI',
        title: 'AI கருவிகள் & பணிமுறைகள்',
        summary: 'நம்பகமான LLM பணிமுறைகள், குறியீடு ஆய்வுக் கருவிகள் மற்றும் பல-வழங்குநர் மாற்று அமைப்புகள்.',
        filterUrl: '/work?q=AI',
      },
      {
        code: '02',
        label: 'இணைய தளங்கள்',
        title: 'முன்தள வடிவமைப்பு',
        summary: 'வகை-பாதுகாப்பான React இடைமுகங்கள், வடிவமைப்பு டோக்கன்கள் மற்றும் அனைத்து திரைகளுக்கும் ஏற்ற அமைப்புகள்.',
        filterUrl: '/work?tech=TypeScript',
      },
      {
        code: '03',
        label: 'பின்தள அமைப்புகள்',
        title: 'API & தரவு ஓட்டம்',
        summary: 'கட்டமைக்கப்பட்ட திட்டங்கள், FastAPI மற்றும் Node.js சேவைகள், பாதுகாப்பான சேவையக சரிபார்ப்பு.',
        filterUrl: '/work?tech=Python',
      },
      {
        code: '04',
        label: 'ஊடாடும் 3D',
        title: 'Three.js & அசைவியக்கம்',
        summary: 'நிகழ்நேர WebGL காட்சிகள், இயற்பியல் உணர்வுடன் கூடிய வடிவமைப்பு மற்றும் மென்மையான அசைவியக்கம்.',
        filterUrl: '/work?q=3D',
      },
    ],
    agEyebrow: 'முக்கிய சிறப்புத் திறன்',
    agHeading: 'Gemini Anti-Gravity பணிமுறைகள்',
    agHint: 'விவரங்களைப் பார்க்க ஒரு பிரிவைத் தேர்வு செய்க',
    agActiveLabel: 'செயலில் உள்ள விவரக்குறிப்பு',
    agLinkedLabel: 'தொடர்புடைய களஞ்சியங்கள்',
    agNodes: [
      {
        id: 'agentic-orchestration',
        title: 'திட்டமிடல் & பல-நிலை செயல்பாடு',
        summary:
          'சிக்கலான மென்பொருள் பணிகளைச் சிறு படிகளாகப் பிரித்து, Gemini Anti-Gravity மூலம் கருவிகள் மற்றும் சரிபார்ப்புப் படிகளுடன் முழுமையாகச் செயல்படுத்துதல்.',
        workflowSteps: [
          'குறியீட்டை ஆய்வு செய்தல்',
          'திட்ட ஆவணம் தயாரித்தல்',
          'மாற்றங்களை இணையாகச் செய்தல்',
          'பில்ட் மற்றும் உலாவி சரிபார்ப்பு',
        ],
      },
      {
        id: 'design-engineering',
        title: 'வடிவமைப்பிலிருந்து குறியீடு வரை',
        summary:
          'பார்வைக் குறிப்புகள் மற்றும் புகைப்படங்களைத் தெளிவான CSS டோக்கன்கள், அனைத்து திரை அளவுகளுக்கும் பொருந்தும் அமைப்பு மற்றும் மென்மையான அசைவுகளாக மாற்றுதல்.',
        workflowSteps: [
          'வடிவமைப்பு குறிப்பு ஆய்வு',
          'தீம் டோக்கன்கள் அமைத்தல்',
          'படங்களை உருவாக்கிச் சுருக்குதல்',
          'நிற மாறுபாடு & திரை சோதனை',
        ],
      },
      {
        id: 'autonomous-qa',
        title: 'உலாவி QA, பிழை நீக்கம் & வேகம்',
        summary:
          'Chrome DevTools மற்றும் Lighthouse மூலம் உண்மையான வடிவமைப்புப் பிழைகள், செயல்திறன் தடைகள் மற்றும் வண்ண மாறுபாடு குறைபாடுகளைக் கண்டறிந்து சரிசெய்தல்.',
        workflowSteps: [
          'கன்சோல் & DOM பதிவு',
          'செயல்திறன் அளவீடு',
          'துல்லியமான திருத்தங்கள்',
          'சேமிப்பதற்கு முன் மறுசரிபார்ப்பு',
        ],
      },
      {
        id: 'rag-tooling',
        title: 'பயன்பாட்டு AI, RAG & கருவிகள்',
        summary:
          'Groq / Ollama / Gemini போன்ற மாதிரிகள், குறியீட்டுப் பகுப்பாய்வு மற்றும் ஆவண வினா-விடை அமைப்புகளை இணைத்து நடைமுறை AI கருவிகளை உருவாக்குதல்.',
        workflowSteps: [
          'தரவைச் சேகரித்துச் சுத்தம் செய்தல்',
          'டைப் செய்யப்பட்ட திட்ட சரிபார்ப்பு',
          'மாற்று மாதிரி ஒருங்கிணைப்பு',
          'நம்பகமான UI வெளியீடு',
        ],
      },
    ],
    workspaceEyebrow: 'பணிச்சூழல்',
    workspaceHeading: 'கருவிகள் & தொழில்நுட்பத் தொகுப்பு',
    workspaceBody:
      'எனது பொது GitHub திட்டங்கள் மற்றும் 3D இணையப் பரிசோதனைகளில் பயன்படுத்தும் மொழிகள் மற்றும் கருவிகள்.',
    eduHeading: 'கல்வித் தகுதி',
    eduEyebrow: 'சரிபார்க்கப்பட்ட கல்விப் பதிவு',
    education: [
      {
        id: 'sece-btech',
        date: 'தற்போது',
        title: 'B.Tech — செயற்கை நுண்ணறிவு & தரவு அறிவியல்',
        organization: 'ஸ்ரீ ஈஸ்வர் பொறியியல் கல்லூரி (SECE)',
        location: 'தமிழ்நாடு',
      },
      {
        id: 'pa-diploma',
        date: 'டிப்ளமோ',
        title: 'டிப்ளமோ — கணினி அறிவியல் மற்றும் பொறியியல்',
        organization: 'பி.ஏ. பாலிடெக்னிக் கல்லூரி',
        location: 'பொள்ளாச்சி, தமிழ்நாடு',
      },
      {
        id: 'pkd-school',
        date: 'பள்ளி',
        title: 'மெட்ரிக் மேல்நிலைப்பள்ளி',
        organization: 'பி.கே.டி மெட்ரிக் மேல்நிலைப்பள்ளி',
        location: 'பொள்ளாச்சி, தமிழ்நாடு',
      },
    ],
    colophonTitle: 'தமிழ் எழுத்து மழைக் குறிப்பு',
    colophonBody:
      'தமிழ் உயிர் மற்றும் மெய்யெழுத்துக்கள் கருப்பு (#0A0A0A) பின்னணியில் #26afff மற்றும் #E8FFF0 ஒளி நிறங்களில் இரு அடுக்குகளாகப் பொழிகின்றன. குறைந்த அசைவு விருப்பம் இருந்தால் அசைவு தானாக நிற்கும்.',
  },
};
