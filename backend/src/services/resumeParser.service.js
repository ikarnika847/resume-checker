import { createRequire } from 'node:module';
import path from 'node:path';
import { AppError } from '../utils/AppError.js';

const require = createRequire(import.meta.url);
// Import internal implementation to avoid pdf-parse's entry-point test-file side effect in ESM.
const pdfParse = require('pdf-parse/lib/pdf-parse.js');

export function normalizeResumeText(rawText) {
  return rawText
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export async function extractResumeText({ file, pastedText }) {
  let extracted = '';
  let sourceName = 'Pasted Resume';

  if (file) {
    sourceName = file.originalname || 'Uploaded Resume';
    const ext = path.extname(sourceName).toLowerCase();

    if (ext === '.txt' || file.mimetype === 'text/plain') {
      extracted = file.buffer.toString('utf-8');
    } else if (ext === '.pdf' || file.mimetype === 'application/pdf') {
      try {
        const parsed = await pdfParse(file.buffer);
        extracted = parsed?.text || '';
      } catch {
        throw new AppError(
          'Could not read text from the uploaded PDF. Ensure it is not password-protected or image-only.',
          400
        );
      }
    } else {
      throw new AppError('Unsupported resume format. Please upload a PDF or TXT file.', 400);
    }
  } else if (pastedText) {
    extracted = pastedText;
  }

  const normalized = normalizeResumeText(extracted);
  if (normalized.length < 80) {
    throw new AppError(
      'Resume content is too short or unreadable (minimum 80 characters required). Upload a text-based PDF or paste your resume text.',
      400
    );
  }

  return {
    resumeText: normalized.slice(0, 25000),
    resumeFileName: sourceName,
  };
}
