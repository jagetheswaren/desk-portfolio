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
  hidden?: boolean;
  order?: number;
}

/**
 * Hand-edited project registry. Populated from scripts/fetch-projects.mjs
 * (src/data/projects.generated.json) in Phase 4.
 * Never invent projects, metrics, or screenshots.
 */
export const projects: ProjectItem[] = [];
