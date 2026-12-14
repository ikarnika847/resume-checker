import {
  ArrowRight,
  FileCheck2,
  FileText,
  History,
  Loader2,
  Search,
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
      setFormError('Please pick a .pdf or .txt file (up to 5 MB).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setFormError('File is larger than 5 MB.');
      return;
    }
    setFormError('');
    setResumeFile(file);
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!resumeFile && resumeText.trim().length < 80) {
      setFormError('Upload your resume file or paste at least 80 characters of resume text.');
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
        <div style={{ marginBottom: 24 }}>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            Resume Checker
          </h1>
          <p style={{ color: '#98a4b7', fontSize: '0.95rem', marginTop: 4 }}>
            Compare your resume with a job description to spot missing skills and plan your interview prep.
          </p>
        </div>

        <div className="dashboard-grid">
          <section className="card">
            <div className="section-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileCheck2 size={18} color="#10b981" />
                <h2 className="section-title">Check a New Resume</h2>
              </div>
            </div>

            {formError && <div className="alert-error">{formError}</div>}

            <form onSubmit={handleGenerate}>
              <div className="two-col">
                <div className="field">
                  <label htmlFor="job-title">Job Title *</label>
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
                  <label htmlFor="company-name">Company</label>
                  <input
                    id="company-name"
                    className="input"
                    placeholder="e.g. Razorpay"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label>Your Resume (PDF or TXT, max 5 MB)</label>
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
                      <FileText size={19} color="#10b981" />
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
                      <UploadCloud size={24} color="#98a4b7" style={{ marginBottom: 6 }} />
                      <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                        Drop your PDF/TXT file here, or click to upload
                      </div>
                      <div style={{ fontSize: '0.79rem', color: '#6c798e', marginTop: 2 }}>
                        You can also paste the text below instead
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
                    placeholder="Paste your experience, skills, projects, and education..."
                    value={resumeText}
                    onChange={(e) => setResumeText(e.target.value)}
                  />
                </div>
              )}

              <div className="field">
                <label htmlFor="job-desc">Job Description *</label>
                <textarea
                  id="job-desc"
                  className="textarea"
                  style={{ minHeight: 130 }}
                  placeholder="Paste the job requirements, tech stack, and responsibilities..."
                  required
                  minLength={40}
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="self-desc">Extra Notes (Optional)</label>
                <input
                  id="self-desc"
                  className="input"
                  placeholder="e.g. 1 year React + Node experience, preparing for backend round"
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
                {generating ? <Loader2 size={17} className="spin" /> : <FileCheck2 size={17} />}
                {generating ? 'Checking resume & building prep plan...' : 'Check Resume'}
              </button>
            </form>
          </section>

          <section className="card">
            <div className="section-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <History size={18} color="#5b7cfa" />
                <h2 className="section-title">Past Checks</h2>
              </div>
              <span style={{ fontSize: '0.82rem', color: '#98a4b7' }}>
                {reports.length} {reports.length === 1 ? 'saved' : 'saved'}
              </span>
            </div>

            <div className="field" style={{ marginBottom: 16 }}>
              <div style={{ position: 'relative' }}>
                <Search
                  size={16}
                  color="#6c798e"
                  style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }}
                />
                <input
                  className="input"
                  style={{ paddingLeft: 36 }}
                  placeholder="Search by role or company..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            {loadingReports ? (
              <div style={{ padding: 32, textAlign: 'center', color: '#98a4b7' }}>
                <Loader2 size={20} className="spin" style={{ marginBottom: 8 }} />
                <div>Loading your past checks...</div>
              </div>
            ) : reports.length === 0 ? (
              <div
                style={{
                  padding: '36px 20px',
                  textAlign: 'center',
                  border: '1px dashed #283141',
                  borderRadius: 10,
                  color: '#98a4b7',
                }}
              >
                <FileText size={26} style={{ marginBottom: 8, opacity: 0.7 }} />
                <div style={{ fontWeight: 600, color: '#eef2f6', marginBottom: 4 }}>
                  No checks saved yet
                </div>
                <div style={{ fontSize: '0.85rem' }}>
                  Run your first resume check on the left and it will show up here.
                </div>
              </div>
            ) : (
              <div className="history-list">
                {reports.map((rep) => (
                  <div key={rep._id} className="history-card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                      <ScoreRing score={rep.matchScore} size={62} strokeWidth={6} label="" />
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.96rem' }}>{rep.jobTitle}</div>
                        <div style={{ fontSize: '0.82rem', color: '#98a4b7' }}>
                          {rep.companyName} • {new Date(rep.createdAt).toLocaleDateString()}
                        </div>
                        <div className="pill-row" style={{ marginTop: 6 }}>
                          <span className="pill pill-green">
                            {rep.matchedSkills?.length || 0} matched
                          </span>
                          <span className="pill pill-amber">
                            {rep.skillGaps?.length || 0} to improve
                          </span>
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                      <Link to={`/reports/${rep._id}`} className="btn btn-secondary btn-sm">
                        View <ArrowRight size={14} />
                      </Link>
                      <button
                        type="button"
                        className="btn btn-danger-ghost"
                        title="Delete check"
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
