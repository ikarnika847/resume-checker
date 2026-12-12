import { z } from 'zod';

export const generateAnalysisSchema = z.object({
  jobTitle: z.string().trim().min(2, 'Job title must be at least 2 characters').max(120),
  companyName: z.string().trim().max(120).optional().default('Target Company'),
  jobDescription: z
    .string()
    .trim()
    .min(40, 'Job description must be at least 40 characters for accurate analysis')
    .max(15000, 'Job description is too long'),
  selfDescription: z.string().trim().max(4000).optional().default(''),
  resumeText: z.string().trim().max(25000).optional().default(''),
});

export const mockAnswerSchema = z.object({
  questionId: z.string().trim().min(1, 'Question ID is required'),
  category: z.enum(['technical', 'behavioral']),
  userAnswer: z
    .string()
    .trim()
    .min(15, 'Please write at least 15 characters for meaningful AI evaluation')
    .max(5000),
});

export const updateResumeDataSchema = z.object({
  fullName: z.string().trim().max(120).optional().default(''),
  headline: z.string().trim().max(160).optional().default(''),
  email: z.string().trim().max(120).optional().default(''),
  phone: z.string().trim().max(60).optional().default(''),
  location: z.string().trim().max(120).optional().default(''),
  links: z.array(z.string().trim().max(250)).max(8).optional().default([]),
  summary: z.string().trim().max(2000).optional().default(''),
  skills: z.array(z.string().trim().max(80)).max(40).optional().default([]),
  experience: z
    .array(
      z.object({
        role: z.string().trim().max(120),
        company: z.string().trim().max(120),
        duration: z.string().trim().max(80),
        bullets: z.array(z.string().trim().max(400)).max(10),
      })
    )
    .max(10)
    .optional()
    .default([]),
  projects: z
    .array(
      z.object({
        name: z.string().trim().max(120),
        techStack: z.string().trim().max(200),
        bullets: z.array(z.string().trim().max(400)).max(8),
      })
    )
    .max(10)
    .optional()
    .default([]),
  education: z
    .array(
      z.object({
        degree: z.string().trim().max(160),
        institution: z.string().trim().max(160),
        year: z.string().trim().max(60),
      })
    )
    .max(6)
    .optional()
    .default([]),
});
