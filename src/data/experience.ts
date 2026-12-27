export interface ExperienceEntry {
  id: string;
  date: string;
  title: string;
  organization: string;
  location?: string;
  category: 'education' | 'hackathon' | 'gamejam' | 'internship';
  note?: string;
}

/**
 * Only verified, real entries belong here.
 * Add your hackathons, game jams, and internships below whenever you're ready.
 */
export const experienceEntries: ExperienceEntry[] = [
  {
    id: 'sece-btech',
    date: 'PRESENT',
    title: 'B.Tech in Artificial Intelligence & Data Science',
    organization: 'Sri Eshwar College of Engineering',
    location: 'Tamil Nadu',
    category: 'education',
  },
  {
    id: 'pa-diploma',
    date: 'DIPLOMA',
    title: 'Diploma in Computer Science and Engineering',
    organization: 'P.A. Polytechnic College',
    location: 'Pollachi, Tamil Nadu',
    category: 'education',
  },
  {
    id: 'pkd-school',
    date: 'SCHOOL',
    title: 'Matric Higher Secondary School',
    organization: 'P.K.D Matric Higher Secondary School',
    location: 'Pollachi, Tamil Nadu',
    category: 'education',
  },
];
