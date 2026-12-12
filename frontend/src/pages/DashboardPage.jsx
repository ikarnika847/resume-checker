import {
  ArrowRight,
  FileText,
  History,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Navbar } from '../components/Navbar.jsx';
import { ScoreRing } from '../components/ScoreRing.jsx';
import { analysisService } from '../services/analysis.service.js';
import { getApiErrorMessage } from '../services/api.js';

export function DashboardPage() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [jobTitle, setJobTitle] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [selfDescription, setSelfDescription] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const [generating, setGenerating] = useState(false);
  const [formError, setFormError] = useState('');

  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  const fetchReports = useCallback(async (q = '') => {
    setLoadingReports(true);
    try {
      const list = await analysisService.listReports(q);
      setReports(list);
    } catch {
      setReports([]);
    } finally {
      setLoadingReports(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReports(searchQuery);
    }, 250);
    return () => clearTimeout(timer);
  }, [fetchReports, searchQuery]);

  const handleFileSelect = (file) => {
    if (!file) return;
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.txt')) {
      setFormError('Please select a .pdf or .txt file (up to 5 MB).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('File exceeds the 5 MB size limit.');
      return;
    }
    setFormError('');
    setResumeFile(file);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!resumeFile && resumeText.trim().length < 80) {
      setFormError('Upload a PDF/TXT resume or paste at least 80 characters of resume text.');
      return;
    }

    const formData = new FormData();
    formData.append('jobTitle', jobTitle.trim());
    formData.append('companyName', companyName.trim() || 'Target Company');
    formData.append('jobDescription', jobDescription.trim());
    formData.append('selfDescription', selfDescription.trim());
    if (resumeFile) {
      formData.append('resume', resumeFile);
    } else {
      formData.append('resumeText', resumeText.trim());
    }

    setGenerating(true);
    try {
      const report = await analysisService.generateReport(formData);
      navigate(`/reports/${report._id}`);
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await analysisService.deleteReport(id);
      setReports((prev) => prev.filter((item) => item._id !== id));
    } catch (err) {
      setFormError(getApiErrorMessage(err));
    }
  };

  return (
    <div>
      <Navbar />
      <main className="container page-main">
        <div style={{ marginBottom: 26 }}>
          <h1 style={{ fontSize: '1.85rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Resume Checker & Interview Prep Studio
          </h1>
          <p style={{ color: '#94a3b8', fontSize: '0.96rem', marginTop: 4 }}>
            Benchmark your resume against a job description, inspect ATS gaps, and generate a custom prep plan.
          </p>
        </div>

        <div className="dashboard-grid">
          {/* Left: New Analysis Form */}
          <section className="card">
            <div className="section-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Sparkles size={18} color="#10b981" />
                <h2 className="section-title">New Resume Analysis</h2>
              </div>
              <span className="pill pill-indigo">Gemini AI</span>
            </div>

            {formError && <div className="alert-error">{formError}</div>}

            <form onSubmit={handleGenerate}>
              <div className="two-col">
                <div className="field">
                  <label htmlFor="job-title">Target Job Title *</label>
                  <input
                    id="job-title"
                    className="input"
                    placeholder="e.g. Full Stack Developer"
                    required
                    minLength={2}
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="company-name">Company Name</label>
                  <input
                    id="company-name"
                    className="input"
                    placeholder="e.g. Razorpay / Startup"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label>Resume File (PDF or TXT, max 5 MB)</label>
                <div
                  className={`dropzone ${isDragging ? 'active' : ''}`}
                  onClick={() => fileInputRef.current?.click()}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    handleFileSelect(e.dataTransfer.files?.[0]);
                  }}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.txt,application/pdf,text/plain"
                    hidden
                    onChange={(e) => handleFileSelect(e.target.files?.[0])}
                  />
                  {resumeFile ? (
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
                      <FileText size={20} color="#10b981" />
                      <span style={{ fontWeight: 600 }}>{resumeFile.name}</span>
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        onClick={(e) => {
                          e.stopPropagation();
                          setResumeFile(null);
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  ) : (
                    <div>
                      <UploadCloud size={26} color="#94a3b8" style={{ marginBottom: 6 }} />
                      <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>
                        Drop your PDF/TXT resume here or click to browse
                      </div>
                      <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>
                        Or paste your resume text below instead
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {!resumeFile && (
                <div className="field">
                  <label htmlFor="resume-text">Or Paste Resume Text</label>
                  <textarea
                    id="resume-text"
                    className="textarea"
                    placeholder="Paste your skills, experience, projects, and education..."
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                  />
                </div>
              )}

              <div className="field">
                <label htmlFor="job-desc">Target Job Description *</label>
                <textarea
                  id="job-desc"
                  className="textarea"
                  style={{ minHeight: 130 }}
                  placeholder="Paste the full job description (requirements, tech stack, responsibilities)..."
                  required
                  minLength={40}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="self-desc">Focus Notes / Context (Optional)</label>
                <input
                  id="self-desc"
                  className="input"
                  placeholder="e.g. 1 year React + Node experience, preparing for system design round"
                  value={selfDescription}
                  onChange={(e) => setSelfDescription(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                style={{ width: '100%', padding: '12px 18px' }}
                disabled={generating}
              >
                {generating ? <Loader2 size={17} className="spin" /> : <Sparkles size={17} />}
                {generating
                  ? 'Analyzing Resume & Generating Interview Plan...'
                  : 'Run ATS Check & Generate Prep Report'}
              </button>
            </form>
          </section>

          {/* Right: Saved Reports History */}
          <section className="card">
            <div className="section-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <History size={18} color="#6366f1" />
                <h2 className="section-title">Saved Reports History</h2>
              </div>
              <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>
                {reports.length} {reports.length === 1 ? 'report' : 'reports'}
              </span>
            </div>

            <div className="field" style={{ marginBottom: 16 }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  color="#64748b"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Filter by job title or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {loadingReports ? (
              <div style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>
                <Loader2 size={20} className="spin" style={{ marginBottom: 8 }} />
                <div>Loading saved reports...</div>
              </div>
            ) : reports.length === 0 ? (
              <div
                style={{
                  padding: '36px 20px',
                  textAlign: 'center',
                  border: '1px dashed rgba(148,163,184,0.2)',
                  borderRadius: 12,
                  color: '#94a3b8',
                }}
              >
                <FileText size={28} style={{ marginBottom: 8, opacity: 0.7 }} />
                <div style={{ fontWeight: 600, color: '#cbd5e1', marginBottom: 4 }}>
                  No reports yet
                </div>
                <div style={{ fontSize: '0.86rem' }}>
                  Submit your first resume & job description on the left to generate an ATS report.
                </div>
              </div>
            ) : (
              <div className="history-list">
                {reports.map((rep) => (
                  <div key={rep._id} className="history-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                      <ScoreRing score={rep.matchScore} size={64} strokeWidth={6} label="" />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{rep.jobTitle}</div>
                        <div style={{ fontSize: '0.83rem', color: '#94a3b8' }}>
                          {rep.companyName} • {new Date(rep.createdAt).toLocaleDateString()}
                        </div>
                        <div className="pill-row" style={{ marginTop: 6 }}>
                          <span className="pill pill-green">
                            {rep.matchedSkills?.length || 0} matched
                          </span>
                          <span className="pill pill-amber">
                            {rep.skillGaps?.length || 0} gaps
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <Link to={`/reports/${rep._id}`} className="btn btn-secondary btn-sm">
                        Open <ArrowRight size={14} />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        title="Delete report"
                        onClick={() => handleDelete(rep._id)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}
