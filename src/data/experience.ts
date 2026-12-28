export interface ExperienceEntry {
  id: string;
  date: string;
  title: string;
  organization: string;
  location?: string;
  category: 'education' | 'hackathon' | 'gamejam' | 'internship' | 'activity';
  note?: string;
  linkedRepos?: string[];
}

/**
 * Verified entries sourced strictly from Jagetheswaren K.'s resume and public repositories.
 */
export const experienceEntries: ExperienceEntry[] = [
  {
    id: 'sece-btech',
    date: 'EXPECTED 2029',
    title: 'B.E./B.Tech. in Artificial Intelligence & Data Science',
    organization: 'Sri Eshwar College of Engineering',
    location: 'Coimbatore, Tamil Nadu',
    category: 'education',
    note: 'Second Year — focusing on AI engineering, full-stack systems, and interactive 3D web development.',
    linkedRepos: ['neurocore', 'hacksync-ai'],
  },
  {
    id: 'intern-aida',
    date: 'INTERNSHIP',
    title: 'Web Development Intern',
    organization: 'AIDA Creatives',
    category: 'internship',
    note: 'Gained practical exposure to website development and frontend workflows using HTML and CSS fundamentals, page structure, styling, and web interface delivery.',
    linkedRepos: ['playforge'],
  },
  {
    id: 'intern-gateway',
    date: 'INTERNSHIP',
    title: 'Application Development Intern',
    organization: 'Gateway Software Solutions',
    location: 'Coimbatore, Tamil Nadu',
    category: 'internship',
    note: 'Gained practical exposure to application-development concepts, software workflows, structure, implementation processes, and end-to-end delivery stages.',
  },
  {
    id: 'adobe-hackathon-2026',
    date: '2026',
    title: 'Adobe University Hackathon — Participation',
    organization: 'Adobe',
    category: 'hackathon',
    note: 'Participated in the 2026 Adobe University Hackathon.',
  },
  {
    id: 'unstop-quizverse-2026',
    date: '2026',
    title: 'Unstop Quizverse 2026 — Participation',
    organization: 'Unstop',
    category: 'activity',
    note: 'Participated in Unstop Quizverse 2026.',
  },
  {
    id: 'pa-diploma',
    date: 'DIPLOMA',
    title: 'Diploma in Computer Science and Engineering',
    organization: 'P.A. Polytechnic College',
    location: 'Pollachi, Tamil Nadu',
    category: 'education',
    note: 'Foundation in programming, computer systems, data structures, and software engineering before lateral entry into B.Tech AI & DS.',
  },
  {
    id: 'pkd-school',
    date: 'SCHOOL',
    title: 'Matric Higher Secondary School (SSLC: 235/500)',
    organization: 'P.K.D. Matric Higher Secondary School',
    location: 'Pollachi, Tamil Nadu',
    category: 'education',
  },
];
