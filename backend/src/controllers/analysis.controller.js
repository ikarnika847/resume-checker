import { AnalysisReport } from '../models/AnalysisReport.model.js';
import {
  evaluateMockAnswer,
  generateResumeAnalysis,
  generateTailoredResumeData,
  generateTopicGuidelines,
} from '../services/ai.service.js';
import { generateResumePdfBuffer } from '../services/pdf.service.js';
import { extractResumeText } from '../services/resumeParser.service.js';
import { AppError } from '../utils/AppError.js';
import { generateAnalysisSchema } from '../validators/analysis.validator.js';

async function findOwnedReport(reportId, userId) {
  const report = await AnalysisReport.findOne({ _id: reportId, user: userId });
  if (!report) {
    throw new AppError('Analysis report not found.', 404);
  }
  return report;
}

export async function generateReport(req, res, next) {
  try {
    const parsedBody = generateAnalysisSchema.safeParse(req.body);
    if (!parsedBody.success) {
      const details = parsedBody.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(details[0]?.message || 'Invalid input', 400, details));
    }

    const { jobTitle, companyName, jobDescription, selfDescription, resumeText: pastedText } =
      parsedBody.data;

    const { resumeText, resumeFileName } = await extractResumeText({
      file: req.file,
      pastedText,
    });

    const aiAnalysis = await generateResumeAnalysis({
      resumeText,
      jobDescription,
      selfDescription,
      jobTitle,
      companyName,
    });

    const report = await AnalysisReport.create({
      user: req.user._id,
      jobTitle,
      companyName,
      jobDescription,
      selfDescription,
      resumeText,
      resumeFileName,
      ...aiAnalysis,
    });

    return res.status(201).json({
      success: true,
      message: 'Resume & interview analysis generated successfully.',
      data: { report },
    });
  } catch (err) {
    return next(err);
  }
}

export async function listReports(req, res, next) {
  try {
    const queryText = (req.query.q || '').toString().trim();
    const filter = { user: req.user._id };

    if (queryText) {
      const escaped = queryText.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { jobTitle: { $regex: escaped, $options: 'i' } },
        { companyName: { $regex: escaped, $options: 'i' } },
      ];
    }

    const reports = await AnalysisReport.find(filter)
      .select(
        'jobTitle companyName resumeFileName matchScore atsBreakdown matchedSkills missingKeywords skillGaps createdAt updatedAt'
      )
      .sort({ createdAt: -1 })
      .limit(50);

    return res.status(200).json({
      success: true,
      data: { reports },
    });
  } catch (err) {
    return next(err);
  }
}

export async function getReportById(req, res, next) {
  try {
    const report = await findOwnedReport(req.params.id, req.user._id);
    return res.status(200).json({
      success: true,
      data: { report },
    });
  } catch (err) {
    return next(err);
  }
}

export async function deleteReport(req, res, next) {
  try {
    const report = await AnalysisReport.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!report) {
      return next(new AppError('Analysis report not found.', 404));
    }

    return res.status(200).json({
      success: true,
      message: 'Report deleted successfully.',
    });
  } catch (err) {
    return next(err);
  }
}

export async function submitMockAnswer(req, res, next) {
  try {
    const { questionId, category, userAnswer } = req.body;
    const report = await findOwnedReport(req.params.id, req.user._id);

    const list =
      category === 'technical' ? report.technicalQuestions : report.behavioralQuestions;
    const questionDoc = list.id(questionId);

    if (!questionDoc) {
      return next(new AppError('Interview question not found in this report.', 404));
    }

    const evaluation = await evaluateMockAnswer({
      question: questionDoc.question,
      intention: questionDoc.intention,
      answerKeyPoints: questionDoc.answerKeyPoints,
      userAnswer,
      jobTitle: report.jobTitle,
    });

    questionDoc.userAnswer = userAnswer;
    questionDoc.aiFeedback = evaluation;
    await report.save();

    return res.status(200).json({
      success: true,
      message: 'Mock answer evaluated.',
      data: {
        question: questionDoc,
        category,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export async function generateReportTopicGuidelines(req, res, next) {
  try {
    const report = await findOwnedReport(req.params.id, req.user._id);
    const forceRegenerate = req.query.regenerate === 'true';

    if (!report.interviewTopicGuidelines?.length || forceRegenerate) {
      const guidelines = await generateTopicGuidelines({
        resumeText: report.resumeText,
        jobDescription: report.jobDescription,
        jobTitle: report.jobTitle,
        matchedSkills: report.matchedSkills,
        missingKeywords: report.missingKeywords,
      });
      report.interviewTopicGuidelines = guidelines;
      await report.save();
    }

    return res.status(200).json({
      success: true,
      data: { interviewTopicGuidelines: report.interviewTopicGuidelines },
    });
  } catch (err) {
    return next(err);
  }
}

export async function generateTailoredDraft(req, res, next) {
  try {
    const report = await findOwnedReport(req.params.id, req.user._id);
    const forceRegenerate = req.query.regenerate === 'true';

    if (!report.tailoredResumeData || forceRegenerate) {
      const tailored = await generateTailoredResumeData({
        resumeText: report.resumeText,
        jobDescription: report.jobDescription,
        selfDescription: report.selfDescription,
        jobTitle: report.jobTitle,
        missingKeywords: report.missingKeywords || [],
      });
      report.tailoredResumeData = tailored;
      await report.save();
    }

    return res.status(200).json({
      success: true,
      data: { tailoredResumeData: report.tailoredResumeData },
    });
  } catch (err) {
    return next(err);
  }
}

export async function updateTailoredResumeData(req, res, next) {
  try {
    const report = await findOwnedReport(req.params.id, req.user._id);
    report.tailoredResumeData = req.body;
    await report.save();

    return res.status(200).json({
      success: true,
      message: 'Tailored resume draft saved.',
      data: { tailoredResumeData: report.tailoredResumeData },
    });
  } catch (err) {
    return next(err);
  }
}

export async function downloadResumePdf(req, res, next) {
  try {
    const report = await findOwnedReport(req.params.id, req.user._id);

    if (!report.tailoredResumeData) {
      const tailored = await generateTailoredResumeData({
        resumeText: report.resumeText,
        jobDescription: report.jobDescription,
        selfDescription: report.selfDescription,
        jobTitle: report.jobTitle,
        missingKeywords: report.missingKeywords || [],
      });
      report.tailoredResumeData = tailored;
      await report.save();
    }

    const pdfBuffer = await generateResumePdfBuffer(report.tailoredResumeData);
    const safeRole = report.jobTitle.replace(/[^a-zA-Z0-9_-]+/g, '-').toLowerCase();
    const filename = `ats-resume-${safeRole || 'tailored'}.pdf`;

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    return res.send(pdfBuffer);
  } catch (err) {
    return next(err);
  }
}
