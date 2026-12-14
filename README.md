# ResumePulse

A full-stack resume checker and interview prep workspace built with React, Node.js, Express, MongoDB, Google Gemini, and Puppeteer.

Upload a resume (PDF or TXT) along with a job description to see how well you match the role, which skills are missing, what interview topics are most likely to come up (and how deep interviewers will probe), practice your answers, and export a clean single-column PDF resume.

**Live App:** https://resume-checker-silk.vercel.app

## What it does

- **Resume vs. JD Match & Skill Gaps:** Extracts text from uploaded PDFs/TXT files and breaks down your fit across Skills, Keywords, Experience, and Formatting, along with missing keywords and priority skill gaps.
- **Interview Topic Blueprint:** Estimates which topics have high/medium/low probability of being asked and whether interviewers will go **in-depth** (skills in both your resume and the JD) or stick to **basics** (skills in the JD that are lighter on your resume).
- **Practice Q&A with Feedback:** Generates role-specific technical and behavioral questions, lets you type your own answer, and scores it with suggestions and an example response.
- **5-Day Study Plan:** Creates a day-by-day checklist focused on closing the gaps found in your report.
- **Resume Builder & PDF Export:** Drafts a role-tailored resume you can edit inline and download as a clean A4 PDF rendered via Puppeteer.

## Engineering highlights

- **Auth & Session Invalidation:** `httpOnly` cookie JWTs with `bcryptjs` password hashing and a `TokenBlacklist` collection using a MongoDB TTL index so logged-out tokens are rejected and auto-cleaned after expiry.
- **Validation & Abuse Protection:** Zod validation on incoming requests and AI JSON responses, Multer file type/size guards (5 MB PDF/TXT only), Helmet headers, CORS with `trust proxy`, and separate rate limits for auth and AI/PDF routes.
- **Puppeteer Browser Reuse:** Keeps a single Chromium instance warm across requests (`pdf.service.js`) instead of launching a new browser process per PDF download.

## Project structure

```text
resume checker/
├── backend/
│   ├── src/
│   │   ├── config/          # Env validation (Zod) and MongoDB connection
│   │   ├── controllers/     # Auth and analysis handlers
│   │   ├── middlewares/     # JWT + blacklist auth, Zod validator, Multer, rate limits, errors
│   │   ├── models/          # User, TokenBlacklist (TTL), AnalysisReport
│   │   ├── routes/          # /api/auth and /api/analysis
│   │   ├── services/        # Gemini client + retries, PDF text parser, Puppeteer PDF builder
│   │   └── validators/      # Request schemas
│   └── tests/               # Node test runner unit & route checks
└── frontend/
    └── src/
        ├── components/      # Navbar, ProtectedRoute, ScoreRing, TopicGuidelinesTab, QuestionPracticeCard, ResumeStudioTab
        ├── context/         # AuthContext
        ├── pages/           # LoginPage, RegisterPage, DashboardPage, ReportDetailPage
        └── services/        # Axios client + API wrappers
```

## Running locally

### Requirements
- Node.js 20+
- MongoDB Atlas URI (or local MongoDB)
- Google Gemini API key

### Setup

1. Install packages in both apps:
   ```bash
   npm run install:all
   ```
2. Create `backend/.env` from `backend/.env.example`:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=your_mongodb_uri
   JWT_SECRET=your_random_secret_at_least_32_chars
   JWT_EXPIRES_IN=7d
   GEMINI_API_KEY=your_gemini_api_key
   GEMINI_MODEL=gemini-3.5-flash-lite
   CLIENT_URL=http://localhost:5173
   PUPPETEER_EXECUTABLE_PATH=
   ```
3. Start the backend and frontend in separate terminals:
   ```bash
   npm run dev:backend
   npm run dev:frontend
   ```
4. Open `http://localhost:5173`.

## Tests & build

```bash
npm run test:backend
npm run build:frontend
```
