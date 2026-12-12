# ResumePulse AI — ATS Resume Checker & Interview Prep Studio

A production-style, full-stack Gen AI platform built with **React, Node.js, Express, MongoDB, Google Gemini API, and Puppeteer**. Upload a resume (PDF/TXT) or paste your resume text alongside a target job description to get an ATS match breakdown, severity-ranked skill gaps, tailored technical/behavioral interview questions with an AI mock answer evaluator, a 5-day prep roadmap, and an ATS-optimized PDF export.

---

## Key Features

- **Secure JWT Auth + Token Blacklisting**: `httpOnly` cookie authentication with `bcryptjs` password hashing and a MongoDB `TokenBlacklist` collection with TTL auto-cleanup on logout.
- **ATS Score & 4-Dimension Breakdown**: Calculates overall ATS fit alongside `Skills Match`, `Keyword Density`, `Experience Fit`, and `ATS Readiness` scores.
- **Skill Gap & Keyword Detection**: Lists matched skills, missing ATS keywords, and `high` / `medium` / `low` severity skill gaps with concrete recommendations.
- **Interactive Mock Interview Evaluator**: Practice writing answers to generated technical & behavioral questions and get an instant AI score (0–100), strengths, improvement tips, and a polished sample answer.
- **5-Day Prep Roadmap**: Structured day-by-day study plan tailored to close the detected gaps.
- **ATS Resume Studio & Puppeteer PDF Engine**: Edit the AI-tailored resume draft inline and export a clean single-column ATS PDF rendered via a **reused singleton Puppeteer Chromium instance** (no per-request browser cold starts).
- **Hardened API Layer**: Helmet security headers, CORS with credentials, Zod request & AI-output schema validation, Multer file type/size validation (5 MB PDF/TXT), and tiered Express rate limiting.

---

## Architecture

```text
resume checker/
├── backend/
│   ├── src/
│   │   ├── config/          # Zod env config & Mongoose connection
│   │   ├── controllers/     # Auth & Analysis route handlers
│   │   ├── middlewares/     # JWT + blacklist guard, Zod validator, Multer, rate limiters, errors
│   │   ├── models/          # User, TokenBlacklist (TTL), AnalysisReport
│   │   ├── routes/          # /api/auth and /api/analysis routers
│   │   ├── services/        # Gemini AI (Zod-validated + retry), PDF parser, Puppeteer pool
│   │   ├── utils/           # AppError helper
│   │   ├── validators/      # Zod request schemas
│   │   ├── app.js           # Express app factory
│   │   └── server.js        # Server bootstrap + graceful shutdown
│   └── tests/               # Node built-in test runner suite
└── frontend/
    └── src/
        ├── components/      # Navbar, ProtectedRoute, ScoreRing, QuestionPracticeCard, ResumeStudioTab
        ├── context/         # AuthContext
        ├── hooks/           # useAuth
        ├── pages/           # LoginPage, RegisterPage, DashboardPage, ReportDetailPage
        └── services/        # Axios client, authService, analysisService
```

---

## Local Setup

### 1. Prerequisites
- **Node.js 20+** (tested on Node v24)
- **MongoDB Atlas** URI (or local MongoDB instance)
- **Google Gemini API Key** ([Google AI Studio](https://aistudio.google.com/))

### 2. Install Dependencies
```bash
npm run install:all
```

### 3. Configure Environment Variables
Create `backend/.env` from `backend/.env.example`:
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb+srv://<user>:<password>@cluster0.mongodb.net/resumepulse?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret_at_least_32_chars
JWT_EXPIRES_IN=7d
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
CLIENT_URL=http://localhost:5173
PUPPETEER_EXECUTABLE_PATH=
```

*(Optional)* Create `frontend/.env` from `frontend/.env.example` if deploying frontend and backend on separate origins.

### 4. Run Locally
Start the backend and frontend in two terminals:
```bash
# Terminal 1
npm run dev:backend

# Terminal 2
npm run dev:frontend
```
Open `http://localhost:5173`.

### 5. Run Tests & Production Build
```bash
npm run test:backend
npm run build:frontend
```
