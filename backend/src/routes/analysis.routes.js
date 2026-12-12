import { Router } from 'express';
import {
  deleteReport,
  downloadResumePdf,
  generateReport,
  generateReportTopicGuidelines,
  generateTailoredDraft,
  getReportById,
  listReports,
  submitMockAnswer,
  updateTailoredResumeData,
} from '../controllers/analysis.controller.js';
import { protect } from '../middlewares/auth.middleware.js';
import { aiLimiter } from '../middlewares/rateLimit.middleware.js';
import { uploadResume } from '../middlewares/upload.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import {
  mockAnswerSchema,
  updateResumeDataSchema,
} from '../validators/analysis.validator.js';

const router = Router();

router.use(protect);

router.get('/', listReports);
router.post('/generate', aiLimiter, uploadResume.single('resume'), generateReport);
router.get('/:id', getReportById);
router.delete('/:id', deleteReport);
router.post('/:id/mock-answer', aiLimiter, validate(mockAnswerSchema), submitMockAnswer);
router.post('/:id/topic-guidelines', aiLimiter, generateReportTopicGuidelines);
router.post('/:id/resume-draft', aiLimiter, generateTailoredDraft);
router.patch('/:id/resume-data', validate(updateResumeDataSchema), updateTailoredResumeData);
router.post('/:id/resume-pdf', aiLimiter, downloadResumePdf);

export default router;
