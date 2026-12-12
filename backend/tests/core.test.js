import assert from 'node:assert/strict';
import http from 'node:http';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { analysisOutputSchema, extractJsonPayload } from '../src/services/ai.service.js';
import { buildAtsResumeHtml } from '../src/services/pdf.service.js';
import { extractResumeText, normalizeResumeText } from '../src/services/resumeParser.service.js';
import {
  generateAnalysisSchema,
  mockAnswerSchema,
} from '../src/validators/analysis.validator.js';
import { registerSchema } from '../src/validators/auth.validator.js';

function startTestServer() {
  const app = createApp();
  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, baseUrl: `http://127.0.0.1:${port}` });
    });
  });
}

test('extractJsonPayload parses fenced and raw JSON objects', () => {
  const fenced = '```json\n{"matchScore": 84, "ok": true}\n```';
  assert.deepEqual(extractJsonPayload(fenced), { matchScore: 84, ok: true });

  const noisy = 'Here is the analysis:\n{"matchScore": 72}\nEnd.';
  assert.deepEqual(extractJsonPayload(noisy), { matchScore: 72 });
});

test('normalizeResumeText and extractResumeText enforce minimum length and clean whitespace', async () => {
  assert.equal(normalizeResumeText('Hello   world\r\n\r\n\r\nNext'), 'Hello world\n\nNext');

  await assert.rejects(
    () => extractResumeText({ pastedText: 'Too short' }),
    /minimum 80 characters/i
  );

  const sampleTxt =
    'Aarav Sharma - Full Stack Developer with 1.5 years experience building Node.js, Express, React, and MongoDB applications.';
  const result = await extractResumeText({
    file: {
      originalname: 'resume.txt',
      mimetype: 'text/plain',
      buffer: Buffer.from(sampleTxt, 'utf-8'),
    },
  });
  assert.equal(result.resumeFileName, 'resume.txt');
  assert.match(result.resumeText, /Full Stack Developer/);
});

test('buildAtsResumeHtml escapes HTML injection while rendering sections', () => {
  const html = buildAtsResumeHtml({
    fullName: 'Test <script>alert(1)</script>',
    headline: 'Backend Developer',
    email: 'dev@example.com',
    skills: ['Node.js', 'MongoDB'],
    summary: 'Built APIs.',
    experience: [],
    projects: [],
    education: [],
  });

  assert.doesNotMatch(html, /<script>alert\(1\)<\/script>/);
  assert.match(html, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(html, /Node\.js • MongoDB/);
});

test('Zod validators enforce auth and analysis contracts', () => {
  const badAuth = registerSchema.safeParse({
    name: 'A',
    email: 'invalid',
    password: '123',
  });
  assert.equal(badAuth.success, false);

  const goodAnalysis = generateAnalysisSchema.safeParse({
    jobTitle: 'Backend Engineer',
    jobDescription: 'We are hiring a Node.js and MongoDB backend engineer with REST API experience.',
  });
  assert.equal(goodAnalysis.success, true);

  const badMock = mockAnswerSchema.safeParse({
    questionId: '123',
    category: 'technical',
    userAnswer: 'too short',
  });
  assert.equal(badMock.success, false);

  const validAnalysis = analysisOutputSchema.safeParse({
    matchScore: 82,
    atsBreakdown: {
      skillsScore: 85,
      keywordsScore: 80,
      experienceScore: 80,
      formattingScore: 83,
    },
    executiveSummary: 'Strong MERN backend fit with minor React state management gaps.',
    matchedSkills: ['Node.js', 'MongoDB'],
    missingKeywords: ['Zod'],
    skillGaps: [],
    strengths: ['REST APIs'],
    technicalQuestions: [
      { question: 'How does JWT work?', intention: 'Auth depth', answerKeyPoints: ['Stateless'] },
    ],
    behavioralQuestions: [
      { question: 'Describe a bug fix.', intention: 'Ownership', answerKeyPoints: ['Root cause'] },
    ],
    preparationPlan: [{ day: 1, focus: 'Node.js', tasks: ['Review Express error middleware'] }],
    interviewTopicGuidelines: [
      {
        topic: 'Node.js & Express APIs',
        probability: 'high',
        depthLevel: 'deep-dive',
        questionSharePercent: 35,
        reason: 'Present heavily in both your resume and the JD.',
        focusSubtopics: ['Middleware', 'JWT Blacklisting'],
      },
    ],
  });
  assert.equal(validAnalysis.success, true);
});

test('Express HTTP routes handle health, auth guard, and 404s', async () => {
  const { server, baseUrl } = await startTestServer();
  try {
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthJson = await healthRes.json();
    assert.equal(healthJson.success, true);
    assert.equal(healthJson.service, 'resumepulse-api');

    const meRes = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(meRes.status, 401);

    const genRes = await fetch(`${baseUrl}/api/analysis/generate`, { method: 'POST' });
    assert.equal(genRes.status, 401);

    const guideRes = await fetch(`${baseUrl}/api/analysis/123/topic-guidelines`, {
      method: 'POST',
    });
    assert.equal(guideRes.status, 401);

    const notFoundRes = await fetch(`${baseUrl}/api/unknown-route`);
    assert.equal(notFoundRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
