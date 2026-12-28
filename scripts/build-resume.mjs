import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { setTimeout as delay } from 'node:timers/promises';

const ROOT = process.cwd();
const OUT_PDF = path.join(ROOT, 'Jagetheswaren_K_Resume.pdf');
const OUT_PUBLIC_PDF = path.join(ROOT, 'public', 'images', 'resume.pdf');
const OUT_PNG = path.join(ROOT, 'Jagetheswaren_K_Resume.png');
const TMP_DIR = path.join(ROOT, '.tmp-resume-build');

fs.mkdirSync(TMP_DIR, { recursive: true });
fs.mkdirSync(path.dirname(OUT_PUBLIC_PDF), { recursive: true });

const CHROME_CANDIDATES = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
];
const chromePath = CHROME_CANDIDATES.find((p) => fs.existsSync(p));
if (!chromePath) throw new Error('No Chromium binary found for vector PDF generation.');

/**
 * Traditional single-page A4 black-and-white serif resume matching the reference layout:
 * - Pure white background, pure black ink, Times New Roman serif, zero color/icons/cards.
 * - Name left, contact block upper-right (no phone number), centered RESUME heading.
 * - Verified facts only; clear distinction between implemented and planned items.
 */
const RESUME_HTML = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Jagetheswaren K — Resume</title>
<style>
  @page {
    size: A4 portrait;
    margin: 11.5mm 13mm 11.5mm 13mm;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  html, body {
    background: #ffffff;
    color: #000000;
    font-family: "Times New Roman", Times, Georgia, serif;
    font-size: 8.45pt;
    line-height: 1.28;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  /* Preview-only sheet padding mirrors @page margins in screen PNG capture */
  @media screen {
    body {
      width: 210mm;
      min-height: 297mm;
      padding: 11.5mm 13mm 11.5mm 13mm;
    }
  }

  a {
    color: #000000;
    text-decoration: none;
  }

  .top-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 12pt;
    margin-bottom: 4pt;
  }

  .candidate-name {
    font-size: 18pt;
    font-weight: 700;
    letter-spacing: 0.02em;
    line-height: 1.05;
    text-transform: uppercase;
    color: #000000;
    padding-bottom: 1pt;
  }

  .contact-block {
    text-align: right;
    font-size: 8.1pt;
    line-height: 1.34;
    color: #000000;
  }

  .contact-block strong {
    font-weight: 700;
  }

  .resume-title {
    text-align: center;
    font-size: 10.5pt;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    margin: 1pt 0 4pt 0;
  }

  section {
    margin-top: 5.5pt;
  }

  .section-heading {
    font-size: 9pt;
    font-weight: 700;
    letter-spacing: 0.02em;
    text-transform: uppercase;
    padding-bottom: 1.4pt;
    border-bottom: 0.75pt solid #000000;
    margin-bottom: 3pt;
    color: #000000;
  }

  .edu-list p {
    margin-bottom: 1.9pt;
    font-size: 8.4pt;
    line-height: 1.28;
  }

  .edu-list p:last-child {
    margin-bottom: 0;
  }

  p.body {
    font-size: 8.4pt;
    line-height: 1.29;
    text-align: left;
    margin-bottom: 1.8pt;
  }

  p.body:last-child {
    margin-bottom: 0;
  }

  .stack-line {
    font-size: 8.3pt;
    line-height: 1.27;
    margin-top: 1.4pt;
  }

  .sub-item {
    margin-bottom: 3.4pt;
  }

  .sub-item:last-child {
    margin-bottom: 0;
  }

  .sub-heading {
    font-size: 8.4pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.01em;
    margin-bottom: 1pt;
  }

  .profile-list p,
  .skills-list p,
  .activity-list p {
    font-size: 8.35pt;
    line-height: 1.29;
    margin-bottom: 1.4pt;
  }

  .profile-list p:last-child,
  .skills-list p:last-child,
  .activity-list p:last-child {
    margin-bottom: 0;
  }

  .mono-url {
    font-size: 8.2pt;
  }

  .note-label {
    font-weight: 700;
  }
</style>
</head>
<body>
  <header>
    <div class="top-header">
      <div class="candidate-name">JAGETHESWAREN K</div>
      <div class="contact-block">
        <div><strong>Email:</strong> <a href="mailto:jagetheswaren@gmail.com">jagetheswaren@gmail.com</a></div>
        <div><strong>LinkedIn:</strong> <a href="https://www.linkedin.com/in/jagetheswaren-k/">linkedin.com/in/jagetheswaren-k/</a></div>
        <div><strong>GitHub:</strong> <a href="https://github.com/jagetheswaren">github.com/jagetheswaren</a></div>
        <div><strong>LeetCode:</strong> <a href="https://leetcode.com/u/Jagetheswaren/">leetcode.com/u/Jagetheswaren/</a></div>
      </div>
    </div>
    <div class="resume-title">RESUME</div>
  </header>

  <section>
    <h2 class="section-heading">EDUCATION</h2>
    <div class="edu-list">
      <p><strong>Sri Eshwar College of Engineering, Coimbatore</strong> &mdash; B.E./B.Tech. Artificial Intelligence and Data Science (AI) | Second Year | Expected 2029.</p>
      <p><strong>P.A. Polytechnic College, Pollachi</strong> &mdash; Diploma in Computer Science and Engineering.</p>
      <p><strong>P.K.D. Matric Higher Secondary School, Pollachi</strong> &mdash; SSLC &mdash; 235/500.</p>
    </div>
  </section>

  <section>
    <h2 class="section-heading">PROJECT 1: PLAYFORGE &mdash; MODULAR GAME PLATFORM</h2>
    <p class="body">PLAYFORGE is a multi-game platform designed to bring multiple interactive games together in a unified gaming environment. Developed a modular TypeScript game architecture structured around 15 games (with 13 playable games documented in the public repository release notes) and a Classic Hangman plugin. Implemented reusable workspaces, a unified game catalogue, and a creator-oriented architecture intended to support future game development and extensions, along with automated workspace builds and testing to verify individual modules.</p>
    <p class="stack-line"><strong>Tech Stack:</strong> React, TypeScript, JavaScript, Vite, Vitest, CSS, Git and GitHub.</p>
  </section>

  <section>
    <h2 class="section-heading">PROJECT 2: HACKSYNC AI &mdash; HACKATHON COLLABORATION PLATFORM</h2>
    <p class="body">HackSync AI is a full-stack MERN collaboration platform for hackathon teams and project coordination (live: <a href="https://jagetheswaren.github.io/hacksync-ai/">jagetheswaren.github.io/hacksync-ai/</a>). Implemented frontend and backend architecture with Gemini AI, Cloudinary media storage, Socket.IO real-time messaging, LiveKit communication, and MongoDB workflows; architecture also covers JWT cookie auth, role-based access, Resend email, and GitHub OAuth.</p>
    <p class="stack-line"><strong>Tech Stack:</strong> React, TypeScript, Vite, Node.js, Express.js, MongoDB, JWT, Cloudinary, Gemini API, LiveKit, Socket.IO, Resend and GitHub OAuth.</p>
  </section>

  <section>
    <h2 class="section-heading">PROJECT 3: NEUROCORE &mdash; AI CONTROL HUB</h2>
    <p class="body">NEUROCORE is a local-first AI control hub focused on building an extensible assistant around a shared orchestrator serving CLI, Textual Command Deck, Web UI, FastAPI gateway, and optional voice interfaces. Implemented architecture connecting local language models via Ollama with shared agents, memory, knowledge/RAG tools, and verification workflows. Ongoing research track (not yet completed): training a small custom transformer model from random weights rather than relying solely on Ollama-served models.</p>
    <p class="stack-line"><strong>Tech Focus:</strong> Python, Ollama, FastAPI, Textual, AI/LLM Integration, AI Agents, RAG, Voice Interfaces, APIs and Automation.</p>
  </section>

  <section>
    <h2 class="section-heading">PROJECT 4: TIDEWATCH / TIDERESCUE</h2>
    <p class="body">TideWatch is a browser-based 3D coastal rescue simulation exploring environmental safety scenarios (live: <a href="https://jagetheswaren.github.io/TideWatch/">jagetheswaren.github.io/TideWatch/</a>). Built configurable weather, wave, time-of-day, and lighting controls with real-time Socket.IO communication, optional webcam motion interaction, and mobile QR control. Hardware integration uses an adapter defaulting to software mode, so the full 3D game runs standalone without ESP32 hardware attached.</p>
    <p class="stack-line"><strong>Tech Stack:</strong> React, TypeScript, Three.js, Vite, Socket.IO, C++ (optional ESP32 adapter) and Web Technologies.</p>
  </section>

  <section>
    <h2 class="section-heading">INTERNSHIP EXPERIENCE</h2>
    <div class="sub-item">
      <div class="sub-heading">AIDA CREATIVES &mdash; WEB DEVELOPMENT INTERN</div>
      <p class="body">Gained practical exposure to website development and frontend workflows using HTML and CSS fundamentals. Worked on page structure, styling, and understanding the process of building and delivering web interfaces.</p>
    </div>
    <div class="sub-item">
      <div class="sub-heading">GATEWAY SOFTWARE SOLUTIONS, COIMBATORE &mdash; APPLICATION DEVELOPMENT INTERN</div>
      <p class="body">Gained practical exposure to application-development concepts and software development workflows. Developed an understanding of application structure, implementation processes, and the stages involved in building software solutions.</p>
    </div>
  </section>

  <section>
    <h2 class="section-heading">CERTIFICATIONS AND ACTIVITIES</h2>
    <div class="activity-list">
      <p><strong>Activities (Participation):</strong> Adobe University Hackathon &mdash; Participation (2026); Unstop Quizverse &mdash; Participation (2026).</p>
      <p><strong>Certifications:</strong> None listed here beyond verified hackathon and quiz participation above.</p>
    </div>
  </section>

  <section>
    <h2 class="section-heading">CODING PROFILES</h2>
    <div class="profile-list">
      <p><strong>LeetCode:</strong> <a class="mono-url" href="https://leetcode.com/u/Jagetheswaren/">https://leetcode.com/u/Jagetheswaren/</a></p>
      <p><strong>SkillRack:</strong> <a class="mono-url" href="https://www.skillrack.com/profile/571573/c5777fbac66012d8387eb09c5e608cdf12d431ad">https://www.skillrack.com/profile/571573/c5777fbac66012d8387eb09c5e608cdf12d431ad</a></p>
      <p><strong>GitHub:</strong> <a class="mono-url" href="https://github.com/jagetheswaren">https://github.com/jagetheswaren</a></p>
      <p><strong>LinkedIn:</strong> <a class="mono-url" href="https://www.linkedin.com/in/jagetheswaren-k/">https://www.linkedin.com/in/jagetheswaren-k/</a></p>
    </div>
  </section>

  <section>
    <h2 class="section-heading">SKILLS</h2>
    <div class="skills-list">
      <p><strong>Programming Languages:</strong> C, C++, Java, Python, JavaScript, TypeScript.</p>
      <p><strong>Core Concepts:</strong> Data Structures, Object-Oriented Programming, Full-Stack Development, REST APIs, Authentication.</p>
      <p><strong>Web Technologies:</strong> HTML5, CSS3, JavaScript, React, Node.js, Express.js.</p>
      <p><strong>Database Technologies:</strong> MongoDB, SQL.</p>
      <p><strong>Tools:</strong> Visual Studio Code, Git, GitHub, PowerShell, Vite, Vitest, Jupyter Notebook.</p>
      <p><strong>Interactive Development:</strong> Three.js, React Three Fiber, Godot.</p>
    </div>
  </section>
</body>
</html>
`;

const htmlPath = path.join(TMP_DIR, 'resume.html');
fs.writeFileSync(htmlPath, RESUME_HTML, 'utf8');

const port = 9350;
const proc = spawn(chromePath, [
  '--headless=new',
  `--remote-debugging-port=${port}`,
  `--user-data-dir=${path.join(TMP_DIR, 'chrome-profile')}`,
  '--no-first-run',
  '--no-default-browser-check',
  'about:blank',
]);

try {
  for (let i = 0; i < 40; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${port}/json/version`);
      if (r.ok) break;
    } catch {}
    await delay(150);
  }

  const fileUrl = `file:///${htmlPath.replace(/\\/g, '/')}`;
  const target = await (await fetch(`http://127.0.0.1:${port}/json/new?${fileUrl}`, { method: 'PUT' })).json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });

  let seq = 0;
  const pending = new Map();
  ws.onmessage = (evt) => {
    const msg = JSON.parse(evt.data);
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg.result);
      pending.delete(msg.id);
    }
  };
  const send = (method, params = {}) => new Promise((res) => {
    const id = ++seq;
    pending.set(id, res);
    ws.send(JSON.stringify({ id, method, params }));
  });

  await delay(800);

  // Measure actual rendered height on exact 210mm A4 width (793.7px @ 96dpi)
  await send('Emulation.setDeviceMetricsOverride', { width: 794, height: 1123, deviceScaleFactor: 2, mobile: false });
  await delay(300);
  const metrics = await send('Runtime.evaluate', {
    returnByValue: true,
    expression: `({ scrollHeight: document.body.scrollHeight, clientHeight: 1123, contentHeight: document.body.getBoundingClientRect().height })`,
  });

  // High-res PNG preview showing true white A4 page with exact 12mm/13mm margins
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(OUT_PNG, Buffer.from(shot.data, 'base64'));

  // Vector PDF with embedded hyperlinks, selectable text, exact A4 portrait size
  const pdfResult = await send('Page.printToPDF', {
    printBackground: true,
    preferCSSPageSize: true,
    paperWidth: 8.2677,   // 210 mm
    paperHeight: 11.6929, // 297 mm
    marginTop: 0,
    marginBottom: 0,
    marginLeft: 0,
    marginRight: 0,
    displayHeaderFooter: false,
  });

  const pdfBuf = Buffer.from(pdfResult.data, 'base64');
  fs.writeFileSync(OUT_PDF, pdfBuf);
  fs.writeFileSync(OUT_PUBLIC_PDF, pdfBuf);

  const rawPdf = pdfBuf.toString('latin1');
  const pages = (rawPdf.match(/\/Type\s*\/Page\b(?!s)/g) || []).length;
  const uris = [...new Set([...rawPdf.matchAll(/\/URI\s*\(([^)]+)\)/g)].map((m) => m[1]))];
  const hasPhone = /\\b[6-9]\\d{9}\\b/.test(rawPdf);
  const hasAreas = /AREAS OF INTEREST/i.test(RESUME_HTML);

  console.log(JSON.stringify({
    outPdf: OUT_PDF,
    outPublicPdf: OUT_PUBLIC_PDF,
    outPng: OUT_PNG,
    sizeKb: Number((pdfBuf.length / 1024).toFixed(1)),
    pages,
    bodyMetrics: metrics.result?.value,
    uriCount: uris.length,
    uris,
    hasPhone,
    hasAreasOfInterest: hasAreas,
  }, null, 2));

  ws.close();
} finally {
  proc.kill();
  try { fs.rmSync(TMP_DIR, { recursive: true, force: true }); } catch {}
}
