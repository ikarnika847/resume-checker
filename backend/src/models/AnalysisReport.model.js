import mongoose from 'mongoose';

const skillGapSchema = new mongoose.Schema(
  {
    skill: { type: String, required: true, trim: true },
    severity: { type: String, enum: ['low', 'medium', 'high'], required: true },
    recommendation: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const interviewQuestionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    intention: { type: String, required: true },
    answerKeyPoints: [{ type: String }],
    userAnswer: { type: String, default: '' },
    aiFeedback: {
      score: { type: Number, min: 0, max: 100, default: null },
      strengths: [{ type: String }],
      improvements: [{ type: String }],
      modelAnswer: { type: String, default: '' },
    },
  },
  { _id: true }
);

const prepDaySchema = new mongoose.Schema(
  {
    day: { type: Number, required: true },
    focus: { type: String, required: true },
    tasks: [{ type: String }],
  },
  { _id: false }
);

const topicGuidelineSchema = new mongoose.Schema(
  {
    topic: { type: String, required: true, trim: true },
    probability: { type: String, enum: ['high', 'medium', 'low'], required: true },
    depthLevel: {
      type: String,
      enum: ['deep-dive', 'practical', 'high-level'],
      required: true,
    },
    questionSharePercent: { type: Number, min: 0, max: 100, default: 0 },
    reason: { type: String, required: true, trim: true },
    focusSubtopics: [{ type: String }],
  },
  { _id: false }
);

const tailoredResumeSchema = new mongoose.Schema(
  {
    fullName: { type: String, default: '' },
    headline: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    location: { type: String, default: '' },
    links: [{ type: String }],
    summary: { type: String, default: '' },
    skills: [{ type: String }],
    experience: [
      {
        role: String,
        company: String,
        duration: String,
        bullets: [String],
      },
    ],
    projects: [
      {
        name: String,
        techStack: String,
        bullets: [String],
      },
    ],
    education: [
      {
        degree: String,
        institution: String,
        year: String,
      },
    ],
  },
  { _id: false }
);

const analysisReportSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    companyName: {
      type: String,
      trim: true,
      maxlength: 120,
      default: 'Target Company',
    },
    jobDescription: {
      type: String,
      required: true,
    },
    selfDescription: {
      type: String,
      default: '',
    },
    resumeText: {
      type: String,
      required: true,
    },
    resumeFileName: {
      type: String,
      default: 'Pasted Resume',
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
      required: true,
    },
    atsBreakdown: {
      skillsScore: { type: Number, min: 0, max: 100, default: 0 },
      keywordsScore: { type: Number, min: 0, max: 100, default: 0 },
      experienceScore: { type: Number, min: 0, max: 100, default: 0 },
      formattingScore: { type: Number, min: 0, max: 100, default: 0 },
    },
    executiveSummary: {
      type: String,
      default: '',
    },
    matchedSkills: [{ type: String }],
    missingKeywords: [{ type: String }],
    skillGaps: [skillGapSchema],
    strengths: [{ type: String }],
    technicalQuestions: [interviewQuestionSchema],
    behavioralQuestions: [interviewQuestionSchema],
    preparationPlan: [prepDaySchema],
    interviewTopicGuidelines: [topicGuidelineSchema],
    tailoredResumeData: {
      type: tailoredResumeSchema,
      default: null,
    },
  },
  { timestamps: true }
);

analysisReportSchema.index({ user: 1, createdAt: -1 });

export const AnalysisReport = mongoose.model('AnalysisReport', analysisReportSchema);
