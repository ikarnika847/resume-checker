import fs from 'node:fs';
import puppeteer from 'puppeteer';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

let browserInstance = null;
let browserLaunchPromise = null;

function resolveExecutablePath() {
  if (env.PUPPETEER_EXECUTABLE_PATH && fs.existsSync(env.PUPPETEER_EXECUTABLE_PATH)) {
    return env.PUPPETEER_EXECUTABLE_PATH;
  }

  const candidatePaths = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ];

  for (const candidate of candidatePaths) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

async function getBrowser() {
  if (browserInstance && browserInstance.connected) {
    return browserInstance;
  }

  if (!browserLaunchPromise) {
    const executablePath = resolveExecutablePath();
    browserLaunchPromise = puppeteer
      .launch({
        headless: true,
        ...(executablePath ? { executablePath } : {}),
        args: [
          '--no-sandbox',
          '--disable-setuid-sandbox',
          '--disable-dev-shm-usage',
          '--disable-gpu',
        ],
      })
      .then((browser) => {
        browserInstance = browser;
        browser.on('disconnected', () => {
          browserInstance = null;
        });
        return browser;
      })
      .finally(() => {
        browserLaunchPromise = null;
      });
  }

  return browserLaunchPromise;
}

export async function closePdfBrowser() {
  if (browserInstance) {
    await browserInstance.close().catch(() => {});
    browserInstance = null;
  }
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildAtsResumeHtml(data) {
  const contactItems = [data.email, data.phone, data.location, ...(data.links || [])]
    .filter(Boolean)
    .map(escapeHtml);

  const skillsText = (data.skills || []).map(escapeHtml).join(' • ');

  const experienceHtml = (data.experience || [])
    .map(
      (exp) => `
      <div class="entry">
        <div class="entry-header">
          <span class="entry-title">${escapeHtml(exp.role)} — <span class="muted">${escapeHtml(exp.company)}</span></span>
          <span class="entry-date">${escapeHtml(exp.duration)}</span>
        </div>
        <ul>
          ${(exp.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </div>`
    )
    .join('');

  const projectsHtml = (data.projects || [])
    .map(
      (proj) => `
      <div class="entry">
        <div class="entry-header">
          <span class="entry-title">${escapeHtml(proj.name)}</span>
          <span class="entry-date">${escapeHtml(proj.techStack)}</span>
        </div>
        <ul>
          ${(proj.bullets || []).map((b) => `<li>${escapeHtml(b)}</li>`).join('')}
        </ul>
      </div>`
    )
    .join('');

  const educationHtml = (data.education || [])
    .map(
      (edu) => `
      <div class="entry-header edu-row">
        <span class="entry-title">${escapeHtml(edu.degree)} — <span class="muted">${escapeHtml(edu.institution)}</span></span>
        <span class="entry-date">${escapeHtml(edu.year)}</span>
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: 'Segoe UI', Arial, Helvetica, sans-serif;
      color: #111827;
      font-size: 10.5pt;
      line-height: 1.42;
      padding: 28px 34px;
    }
    header {
      border-bottom: 1.5px solid #1f2937;
      padding-bottom: 10px;
      margin-bottom: 14px;
    }
    h1 {
      font-size: 20pt;
      font-weight: 700;
      letter-spacing: -0.02em;
      color: #0f172a;
    }
    .headline {
      font-size: 11pt;
      font-weight: 600;
      color: #334155;
      margin-top: 2px;
    }
    .contact {
      margin-top: 6px;
      font-size: 9.2pt;
      color: #475569;
    }
    section {
      margin-bottom: 13px;
    }
    h2 {
      font-size: 10.5pt;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.06em;
      color: #0f172a;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 3px;
      margin-bottom: 7px;
    }
    .summary {
      color: #1e293b;
      font-size: 10pt;
    }
    .skills-line {
      font-size: 9.8pt;
      color: #1e293b;
    }
    .entry {
      margin-bottom: 9px;
    }
    .entry-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 12px;
    }
    .entry-title {
      font-weight: 700;
      font-size: 10.2pt;
      color: #0f172a;
    }
    .muted {
      font-weight: 500;
      color: #334155;
    }
    .entry-date {
      font-size: 9.2pt;
      color: #475569;
      white-space: nowrap;
    }
    ul {
      margin-top: 3px;
      padding-left: 16px;
    }
    li {
      margin-bottom: 2.5px;
      font-size: 9.8pt;
      color: #1e293b;
    }
    .edu-row {
      margin-bottom: 4px;
    }
  </style>
</head>
<body>
  <header>
    <h1>${escapeHtml(data.fullName || 'Candidate Resume')}</h1>
    ${data.headline ? `<div class="headline">${escapeHtml(data.headline)}</div>` : ''}
    ${contactItems.length ? `<div class="contact">${contactItems.join(' | ')}</div>` : ''}
  </header>

  ${
    data.summary
      ? `<section>
           <h2>Professional Summary</h2>
           <p class="summary">${escapeHtml(data.summary)}</p>
         </section>`
      : ''
  }

  ${
    skillsText
      ? `<section>
           <h2>Technical Skills</h2>
           <p class="skills-line">${skillsText}</p>
         </section>`
      : ''
  }

  ${
    experienceHtml
      ? `<section>
           <h2>Experience</h2>
           ${experienceHtml}
         </section>`
      : ''
  }

  ${
    projectsHtml
      ? `<section>
           <h2>Projects</h2>
           ${projectsHtml}
         </section>`
      : ''
  }

  ${
    educationHtml
      ? `<section>
           <h2>Education</h2>
           ${educationHtml}
         </section>`
      : ''
  }
</body>
</html>`;
}

export async function generateResumePdfBuffer(resumeData) {
  let page = null;
  try {
    const browser = await getBrowser();
    page = await browser.newPage();
    const html = buildAtsResumeHtml(resumeData);
    await page.setContent(html, { waitUntil: 'domcontentloaded' });
    const pdfUint8 = await page.pdf({
      format: 'A4',
      printBackground: true,
      margin: {
        top: '10mm',
        right: '10mm',
        bottom: '10mm',
        left: '10mm',
      },
    });
    return Buffer.from(pdfUint8);
  } catch (err) {
    throw new AppError(`PDF generation failed: ${err.message}`, 500);
  } finally {
    if (page) {
      await page.close().catch(() => {});
    }
  }
}
