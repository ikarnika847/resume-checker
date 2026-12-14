import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

const topicGuidelineItemSchema = z.object({
  topic: z.string(),
  probability: z.enum(['high', 'medium', 'low']),
  depthLevel: z.enum(['deep-dive', 'practical', 'high-level']),
  questionSharePercent: z.number().min(0).max(100),
  reason: z.string(),
  focusSubtopics: z.array(z.string()).default([]),
});

const topicGuidelinesOutputSchema = z.object({
  interviewTopicGuidelines: z.array(topicGuidelineItemSchema).min(1),
});

export const analysisOutputSchema = z.object({
  matchScore: z.number().min(0).max(100),
  atsBreakdown: z.object({
    skillsScore: z.number().min(0).max(100),
    keywordsScore: z.number().min(0).max(100),
    experienceScore: z.number().min(0).max(100),
    formattingScore: z.number().min(0).max(100),
  }),
  executiveSummary: z.string().min(10),
  matchedSkills: z.array(z.string()).default([]),
  missingKeywords: z.array(z.string()).default([]),
  skillGaps: z
    .array(
      z.object({
        skill: z.string(),
        severity: z.enum(['low', 'medium', 'high']),
        recommendation: z.string(),
      })
    )
    .default([]),
  strengths: z.array(z.string()).default([]),
  technicalQuestions: z
    .array(
      z.object({
        question: z.string(),
        intention: z.string(),
        answerKeyPoints: z.array(z.string()).default([]),
      })
    )
    .min(1),
  behavioralQuestions: z
    .array(
      z.object({
        question: z.string(),
        intention: z.string(),
        answerKeyPoints: z.array(z.string()).default([]),
      })
    )
    .min(1),
  preparationPlan: z
    .array(
      z.object({
        day: z.number().int().positive(),
        focus: z.string(),
        tasks: z.array(z.string()).min(1),
      })
    )
    .min(1),
  interviewTopicGuidelines: z.array(topicGuidelineItemSchema).min(1),
});

const mockEvalSchema = z.object({
  score: z.number().min(0).max(100),
  strengths: z.array(z.string()).default([]),
  improvements: z.array(z.string()).default([]),
  modelAnswer: z.string().min(20),
});

const tailoredResumeSchema = z.object({
  fullName: z.string().default('Candidate Name'),
  headline: z.string().default(''),
  email: z.string().default(''),
  phone: z.string().default(''),
  location: z.string().default(''),
  links: z.array(z.string()).default([]),
  summary: z.string().default(''),
  skills: z.array(z.string()).default([]),
  experience: z
    .array(
      z.object({
        role: z.string(),
        company: z.string(),
        duration: z.string(),
        bullets: z.array(z.string()),
      })
    )
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string(),
        techStack: z.string(),
        bullets: z.array(z.string()),
      })
    )
    .default([]),
  education: z
    .array(
      z.object({
        degree: z.string(),
        institution: z.string(),
        year: z.string(),
      })
    )
    .default([]),
});

let aiClient = null;

function getAiClient() {
  if (!env.GEMINI_API_KEY) {
    throw new AppError(
      'GEMINI_API_KEY is not configured. Add your Google Gemini API key to backend/.env.',
      503
    );
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  }
  return aiClient;
}

export function extractJsonPayload(rawText) {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/i, '')
    .trim();

  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start !== -1 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error('AI response did not contain valid JSON.');
  }
}

async function generateValidatedJson({ prompt, schema, retries = 2 }) {
  const ai = getAiClient();
  let lastError = null;

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const response = await ai.models.generateContent({
        model: env.GEMINI_MODEL,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          temperature: 0.35,
        },
      });

      const rawText = response.text;
      if (!rawText) {
        throw new Error('Empty response received from Gemini.');
      }

      const json = extractJsonPayload(rawText);
      const parsed = schema.safeParse(json);
      if (!parsed.success) {
        throw new Error(`AI schema mismatch: ${parsed.error.issues[0]?.message || 'invalid shape'}`);
      }

      return parsed.data;
    } catch (err) {
      lastError = err;
      const isQuotaOrAuth =
        err?.status === 401 || err?.status === 403 || /api key/i.test(err?.message || '');
      if (isQuotaOrAuth) {
        throw new AppError(
          'Gemini API authentication failed. Please check GEMINI_API_KEY in backend/.env.',
          502
        );
      }
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, 600 * (attempt + 1)));
      }
    }
  }

  throw new AppError(
    `AI service temporarily failed to generate structured output: ${lastError?.message || 'Unknown error'}`,
    502
  );
}

export async function generateResumeAnalysis({
  resumeText,
  jobDescription,
  selfDescription,
  jobTitle,
  companyName,
}) {
  const prompt = `
You are a helpful senior engineer reviewing a developer's resume against a job description.
Write in plain, natural, everyday English — direct and practical, without corporate buzzwords or stiff AI phrasing.

Target Role: ${jobTitle}
Target Company: ${companyName || 'Not specified'}
Candidate Notes / Self Description: ${selfDescription || 'None provided'}

--- JOB DESCRIPTION ---
${jobDescription}

--- CANDIDATE RESUME ---
${resumeText}

Return ONLY a valid JSON object matching this exact structure (all numbers between 0 and 100):
{
  "matchScore": number,
  "atsBreakdown": {
    "skillsScore": number,
    "keywordsScore": number,
    "experienceScore": number,
    "formattingScore": number
  },
  "executiveSummary": "2-3 concise sentences explaining fit, biggest strength, and top blocker.",
  "matchedSkills": ["skill1", "skill2"],
  "missingKeywords": ["keyword1", "keyword2"],
  "skillGaps": [
    {
      "skill": "Skill or requirement name",
      "severity": "low" | "medium" | "high",
      "recommendation": "Concrete action to close this gap"
    }
  ],
  "strengths": ["specific strength grounded in the resume"],
  "technicalQuestions": [
    {
      "question": "Role-specific technical interview question grounded in the resume & JD",
      "intention": "What the interviewer is testing",
      "answerKeyPoints": ["key point 1", "key point 2", "key point 3"]
    }
  ],
  "behavioralQuestions": [
    {
      "question": "Behavioral or ownership question relevant to the role",
      "intention": "What signal the interviewer looks for",
      "answerKeyPoints": ["STAR structure tip 1", "STAR structure tip 2"]
    }
  ],
  "preparationPlan": [
    {
      "day": 1,
      "focus": "Theme for Day 1",
      "tasks": ["Specific task 1", "Specific task 2"]
    }
  ],
  "interviewTopicGuidelines": [
    {
      "topic": "Topic or skill area (e.g., Node.js & REST APIs, React State Management, Docker)",
      "probability": "high" | "medium" | "low",
      "depthLevel": "deep-dive" | "practical" | "high-level",
      "questionSharePercent": number,
      "reason": "Why this topic has this probability and depth based on both the resume and JD",
      "focusSubtopics": ["subtopic 1", "subtopic 2", "subtopic 3"]
    }
  ]
}

Constraints:
- Provide 5 to 6 technicalQuestions, 3 to 4 behavioralQuestions, and a 5-day preparationPlan (day 1 through 5).
- Provide 5 to 7 interviewTopicGuidelines ordered from highest to lowest probability:
  - Use "deep-dive" when a skill appears strongly in BOTH the resume and JD (interviewers grill internals, edge cases, and real project trade-offs).
  - Use "practical" for core coding/implementation topics.
  - Use "high-level" when a skill is in the JD (or nice-to-have) but light/missing in the resume (interviewers mostly check conceptual familiarity rather than deep syntax).
  - questionSharePercent values across topics should roughly total ~100.
- Provide 3 to 6 skillGaps ordered by severity.
- Do not invent candidate experience that is not in the resume.
- Keep all explanations short, direct, and easy to understand.
`;

  return generateValidatedJson({ prompt, schema: analysisOutputSchema });
}

export async function evaluateMockAnswer({
  question,
  intention,
  answerKeyPoints,
  userAnswer,
  jobTitle,
}) {
  const prompt = `
You are a hiring manager interviewing a candidate for: ${jobTitle}.
Review their answer in plain, constructive, everyday English (like giving real feedback after a mock interview).

Question: ${question}
Interviewer Intention: ${intention}
Expected Key Points: ${answerKeyPoints.join('; ')}

Candidate's Answer:
${userAnswer}

Return ONLY valid JSON matching:
{
  "score": number (0 to 100),
  "strengths": ["what the candidate explained well"],
  "improvements": ["specific missing depth, clarity, or metric to improve"],
  "modelAnswer": "A concise, strong, realistic interview-ready sample answer (4-6 sentences)"
}
`;

  return generateValidatedJson({ prompt, schema: mockEvalSchema });
}

export async function generateTailoredResumeData({
  resumeText,
  jobDescription,
  selfDescription,
  jobTitle,
  missingKeywords,
}) {
  const prompt = `
You are an expert ATS resume writer. Rewrite and structure the candidate's existing resume so it is cleanly tailored for the target role while remaining 100% truthful to the candidate's actual background.

Target Role: ${jobTitle}
Candidate Notes: ${selfDescription || 'None'}
Important Missing Keywords to integrate ONLY where genuinely supported by the candidate's background: ${missingKeywords.join(', ')}

--- JOB DESCRIPTION ---
${jobDescription}

--- ORIGINAL RESUME ---
${resumeText}

Return ONLY valid JSON matching:
{
  "fullName": "Candidate Full Name",
  "headline": "Target Role Headline (e.g., Full Stack Engineer | React, Node.js, MongoDB)",
  "email": "email if present else empty string",
  "phone": "phone if present else empty string",
  "location": "city/country if present else empty string",
  "links": ["GitHub or LinkedIn URLs found in resume"],
  "summary": "3-line ATS-friendly professional summary tailored to the target role",
  "skills": ["ordered list of relevant technical skills"],
  "experience": [
    {
      "role": "Job Title",
      "company": "Company Name",
      "duration": "Start - End",
      "bullets": ["Action-verb + impact/metric bullet"]
    }
  ],
  "projects": [
    {
      "name": "Project Name",
      "techStack": "Comma-separated tech stack",
      "bullets": ["Concise technical achievement bullet"]
    }
  ],
  "education": [
    {
      "degree": "Degree / Program",
      "institution": "School / University",
      "year": "Year"
    }
  ]
}
`;

  return generateValidatedJson({ prompt, schema: tailoredResumeSchema });
}

export async function generateTopicGuidelines({
  resumeText,
  jobDescription,
  jobTitle,
  matchedSkills,
  missingKeywords,
}) {
  const prompt = `
You are a senior technical interviewer designing an interview question blueprint for a candidate applying for: ${jobTitle}.
Compare the candidate's resume against the job description and determine:
1. Which topics have HIGH, MEDIUM, or LOW probability of appearing in the interview.
2. What question DEPTH the interviewer will probe for each topic:
   - "deep-dive": Skill appears strongly in BOTH the resume and JD -> expect tough follow-ups, internals, edge cases, and project architecture questions.
   - "practical": Core hands-on coding or implementation familiarity.
   - "high-level": Skill is in the JD or nice-to-have, but light or missing on the resume -> expect conceptual overview / architectural familiarity questions rather than deep syntax.

Matched Skills: ${(matchedSkills || []).join(', ') || 'N/A'}
Missing / Light Keywords: ${(missingKeywords || []).join(', ') || 'N/A'}

--- JOB DESCRIPTION ---
${jobDescription}

--- CANDIDATE RESUME ---
${resumeText}

Return ONLY valid JSON matching:
{
  "interviewTopicGuidelines": [
    {
      "topic": "Topic name",
      "probability": "high" | "medium" | "low",
      "depthLevel": "deep-dive" | "practical" | "high-level",
      "questionSharePercent": number (0 to 100),
      "reason": "1-2 sentence rationale referencing both the resume and JD",
      "focusSubtopics": ["subtopic 1", "subtopic 2", "subtopic 3"]
    }
  ]
}

Constraints:
- Provide 5 to 7 topics ordered from highest probability to lowest.
- questionSharePercent across the list should roughly sum to ~100.
`;

  const result = await generateValidatedJson({ prompt, schema: topicGuidelinesOutputSchema });
  return result.interviewTopicGuidelines;
}
