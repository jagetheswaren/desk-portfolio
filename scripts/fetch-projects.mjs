import fs from 'node:fs';
import path from 'node:path';

const USERNAME = 'jagetheswaren';
const OUTPUT_PATH = path.resolve('src/data/projects.generated.json');
const HEADERS = {
  'User-Agent': 'jagetheswaren-portfolio-fetcher',
  Accept: 'application/vnd.github+json',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
};

const KNOWN_PRIORITY = [
  'pulseworks-ai',
  'nexora-ops',
  'vel-studio-web',
  'bloodbank',
  'playforge',
  'lunar-habitat-environmental-control',
  'neurocore',
  'intellireview',
  'popai',
  'runner',
  'hacksync',
  'border-safety',
];

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function stripMarkdown(text) {
  return text
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, '') // linked badges
    .replace(/!\[[^\]]*\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/[`*_~>#]+/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function extractReadmeSections(rawReadme, repoName, branch) {
  if (!rawReadme) {
    return { problem: '', features: [], screenshotUrl: undefined };
  }

  // Extract first real screenshot/image from README (skip badges/shields/skillicons)
  let screenshotUrl;
  const imgMatches = [...rawReadme.matchAll(/!\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)];
  for (const m of imgMatches) {
    const candidate = m[1];
    if (/shields\.io|badgen|badge|skillicons|github\.com\/.*\/actions|travis|codecov/i.test(candidate)) continue;
    if (/^https?:\/\//i.test(candidate)) {
      screenshotUrl = candidate;
    } else {
      const cleanRel = candidate.replace(/^\.?\//, '');
      screenshotUrl = `https://raw.githubusercontent.com/${USERNAME}/${repoName}/${branch}/${cleanRel}`;
    }
    break;
  }

  // Remove fenced code blocks and linked badge lines before extracting prose and bullets
  const noCode = rawReadme
    .replace(/```[\s\S]*?```/g, '\n')
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, '');
  const lines = noCode.split(/\r?\n/);

  // Parse markdown into heading -> content blocks
  const sections = [];
  let current = { heading: 'intro', lines: [] };
  for (const line of lines) {
    const h = line.match(/^#{1,4}\s+(.+)/);
    if (h) {
      sections.push(current);
      current = { heading: h[1].trim().toLowerCase(), lines: [] };
    } else {
      current.lines.push(line);
    }
  }
  sections.push(current);

  const findSection = (re) => sections.find((s) => re.test(s.heading));

  // Problem / Overview prose (2–4 real sentences max)
  const problemSec =
    findSection(/problem|why|overview|about|summary|introduction|motivation/) ??
    sections.find((s) => s.lines.some((l) => stripMarkdown(l).length > 50));

  let problem = '';
  if (problemSec) {
    const prose = problemSec.lines
      .filter((l) => !/^\s*([-*+]|\d+\.)\s+/.test(l) && !/^\s*\|/.test(l))
      .map(stripMarkdown)
      .filter((l) => l.length > 25 && !/^https?:\/\//i.test(l));
    const joined = prose.join(' ').replace(/\s+/g, ' ').trim();
    const sentences = joined.match(/[^.!?]+[.!?]+/g) ?? (joined ? [joined] : []);
    problem = sentences.slice(0, 4).join(' ').trim();
  }

  // Real feature bullet list
  const featSec = findSection(/feature|capabilit|highlight|what it does|key|functionalit|architecture|module/);
  const sourceLines = featSec ? featSec.lines : lines;
  const features = [];
  for (const l of sourceLines) {
    const m = l.match(/^\s*(?:[-*+]|\d+\.)\s+(.+)/);
    if (!m) continue;
    const cleaned = stripMarkdown(m[1]);
    if (cleaned.length < 10 || cleaned.length > 140) continue;
    if (cleaned.endsWith(':')) continue; // skip sub-group labels
    if (/^(npm|pip|git|cd|node|python|docker)\s+/i.test(cleaned)) continue;
    if (features.includes(cleaned)) continue;
    features.push(cleaned);
    if (features.length >= 8) break;
  }

  return { problem, features, screenshotUrl };
}

async function fetchWithTimeout(url, label = url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(10000) });
  if (res.status === 403 || res.status === 429) {
    const remaining = res.headers.get('x-ratelimit-remaining');
    console.warn(`Rate-limit/forbidden (${res.status}, remaining=${remaining ?? '?'}) on ${label}`);
  }
  return res;
}

async function fetchText(url) {
  try {
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    return res.text();
  } catch {
    return null;
  }
}

async function fetchJson(url) {
  try {
    const res = await fetchWithTimeout(url);
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

async function main() {
  let previousBySlug = new Map();
  if (fs.existsSync(OUTPUT_PATH)) {
    try {
      const prev = JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
      if (Array.isArray(prev)) {
        previousBySlug = new Map(prev.map((item) => [item.slug, item]));
      }
    } catch {
      previousBySlug = new Map();
    }
  }

  console.log(`Fetching public repositories for ${USERNAME}...`);
  const repos = await fetchJson(`https://api.github.com/users/${USERNAME}/repos?per_page=100&sort=updated`);
  if (!Array.isArray(repos) || repos.length === 0) {
    throw new Error('Failed to fetch valid non-empty repository list from GitHub API; existing projects.generated.json preserved.');
  }

  const publicRepos = repos.filter(
    (r) =>
      r &&
      !r.fork &&
      !r.archived &&
      !r.private &&
      typeof r.name === 'string' &&
      typeof r.html_url === 'string' &&
      /^https:\/\/github\.com\//i.test(r.html_url),
  );
  if (publicRepos.length === 0) {
    throw new Error('GitHub API returned zero valid public repositories; existing projects.generated.json preserved.');
  }
  console.log(`Found ${repos.length} total repos (${publicRepos.length} valid public, non-fork, non-archived).`);

  const results = [];
  for (const repo of publicRepos) {
    const slug = toSlug(repo.name);
    const prev = previousBySlug.get(slug);
    const branch = repo.default_branch || 'main';
    const rawReadmeUrl = `https://raw.githubusercontent.com/${USERNAME}/${repo.name}/${branch}/README.md`;
    const [readme, langMap] = await Promise.all([
      fetchText(rawReadmeUrl).then(async (t) =>
        t ?? fetchText(`https://raw.githubusercontent.com/${USERNAME}/${repo.name}/${branch}/readme.md`),
      ),
      fetchJson(repo.languages_url),
    ]);

    const { problem, features, screenshotUrl } = extractReadmeSections(readme, repo.name, branch);

    let languages = [];
    if (langMap && typeof langMap === 'object') {
      const entries = Object.entries(langMap).filter(([, bytes]) => typeof bytes === 'number' && bytes > 0);
      const total = entries.reduce((sum, [, bytes]) => sum + bytes, 0);
      if (total > 0) {
        languages = entries
          .sort((a, b) => b[1] - a[1])
          .map(([name, bytes]) => ({
            name,
            bytes,
            percent: Number(((bytes / total) * 100).toFixed(1)),
          }));
      }
    } else if (prev && Array.isArray(prev.languages) && prev.languages.length > 0) {
      // Preserve last verified language shares if a transient rate-limit hits
      languages = prev.languages;
    }

    const lower = `${repo.name} ${repo.description ?? ''}`.toLowerCase();
    const matchIdx = KNOWN_PRIORITY.findIndex((kw) => lower.includes(kw));

    results.push({
      slug,
      name: repo.name,
      repoName: repo.name,
      description: repo.description || '',
      problem: problem || repo.description || prev?.problem || '',
      features: features.length > 0 ? features : (Array.isArray(prev?.features) ? prev.features : []),
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      languages,
      githubUrl: repo.html_url,
      liveUrl: repo.homepage && /^https?:\/\//i.test(repo.homepage) ? repo.homepage : undefined,
      screenshotUrl: screenshotUrl ?? prev?.screenshotUrl,
      hasReadme: Boolean(readme) || Boolean(prev?.hasReadme),
      pushedAt: repo.pushed_at,
      priority: matchIdx === -1 ? 999 : matchIdx,
      stars: typeof repo.stargazers_count === 'number' ? repo.stargazers_count : 0,
    });
  }

  results.sort((a, b) => a.priority - b.priority || b.pushedAt.localeCompare(a.pushedAt));

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, JSON.stringify(results, null, 2), 'utf8');

  console.log(`\nWrote ${results.length} repositories to ${OUTPUT_PATH}`);
  for (const r of results) {
    const langSummary = r.languages.slice(0, 3).map((l) => `${l.name} ${l.percent}%`).join(', ') || 'none';
    console.log(
      `  [${r.priority < 999 ? '★' : ' '}] ${r.name.padEnd(38)} | readme:${r.hasReadme ? 'Y' : 'N'} img:${r.screenshotUrl ? 'Y' : 'N'} feat:${r.features.length} | ${langSummary}`,
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
