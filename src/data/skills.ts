export interface SkillSticker {
  id: string;
  label: string;
  slug: string; // simple-icons slug
  color: string;
  tilt: number;
}

/**
 * Desk sticker set — rendered with real logos from Simple Icons / Devicon.
 */
export const deskSkills: SkillSticker[] = [
  { id: 'python', label: 'Python', slug: 'python', color: '#3776AB', tilt: -5 },
  { id: 'typescript', label: 'TypeScript', slug: 'typescript', color: '#3178C6', tilt: 4 },
  { id: 'react', label: 'React', slug: 'react', color: '#20232A', tilt: -3 },
  { id: 'nodejs', label: 'Node.js', slug: 'nodedotjs', color: '#339933', tilt: 6 },
  { id: 'threejs', label: 'Three.js', slug: 'threedotjs', color: '#0B0B0F', tilt: -4 },
  { id: 'git', label: 'Git', slug: 'git', color: '#F05032', tilt: 3 },
];
