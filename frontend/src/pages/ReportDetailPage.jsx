import {
  AlertTriangle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Compass,
  Download,
  FileCode2,
  Loader2,
  MessageSquareCode,
  Target,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Navbar } from '../components/Navbar.jsx';
import { QuestionPracticeCard } from '../components/QuestionPracticeCard.jsx';
import { ResumeStudioTab } from '../components/ResumeStudioTab.jsx';
import { ScoreRing } from '../components/ScoreRing.jsx';
import { TopicGuidelinesTab } from '../components/TopicGuidelinesTab.jsx';
import { analysisService } from '../services/analysis.service.js';
import { getApiErrorMessage } from '../services/api.js';

const TABS = [
  { id: 'overview', label: 'Overview & Skill Gaps', icon: Target },
  { id: 'blueprint', label: 'Topic Probability & Depth', icon: Compass },
  { id: 'questions', label: 'Interview Q&A + Mock Practice', icon: MessageSquareCode },
  { id: 'roadmap', label: '5-Day Prep Roadmap', icon: CalendarDays },
  { id: 'resume', label: 'ATS Resume Studio', icon: FileCode2 },
];

export function ReportDetailPage() {
  const { id } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('overview');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    analysisService
      .getReportById(id)
      .then((data) => {
        if (active) setReport(data);
      })
      .catch((err) => {
        if (active) setError(getApiErrorMessage(err));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  const handleQuickPdf = async () => {
    setDownloadingPdf(true);
    try {
      await analysisService.downloadResumePdf(report._id);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleQuestionEvaluated = (category, updatedQuestion) => {
    setReport((prev) => {
      if (!prev) return prev;
      const key = category === 'technical' ? 'technicalQuestions' : 'behavioralQuestions';
      return {
        ...prev,
        [key]: prev[key].map((q) => (q._id === updatedQuestion._id ? updatedQuestion : q)),
      };
    });
  };

  const handleDraftUpdated = (tailoredResumeData) => {
    setReport((prev) => (prev ? { ...prev, tailoredResumeData } : prev));
  };

  const handleGuidelinesUpdated = (interviewTopicGuidelines) => {
    setReport((prev) => (prev ? { ...prev, interviewTopicGuidelines } : prev));
  };

  if (loading) {
    return (
      <div>
        <Navbar />
        <main className="container page-main" style={{ textAlign: 'center', paddingTop: 80 }}>
          <Loader2 size={28} className="spin" color="#10b981" />
          <p style={{ color: '#94a3b8', marginTop: 10 }}>Loading analysis report...</p>
        </main>
      </div>
    );
  }

  if (error || !report) {
    return (
      <div>
        <Navbar />
        <main className="container page-main">
          <div className="alert-error">{error || 'Report could not be loaded.'}</div>
          <Link to="/" className="btn btn-secondary">
            <ArrowLeft size={15} /> Back to Dashboard
          </Link>
        </main>
      </div>
    );
  }

  const breakdownItems = [
    { label: 'Skills Match', value: report.atsBreakdown?.skillsScore ?? 0 },
    { label: 'Keyword Density', value: report.atsBreakdown?.keywordsScore ?? 0 },
    { label: 'Experience Fit', value: report.atsBreakdown?.experienceScore ?? 0 },
    { label: 'ATS Readiness', value: report.atsBreakdown?.formattingScore ?? 0 },
  ];

  return (
    <div>
      <Navbar />
      <main className="container page-main">
        <div style={{ marginBottom: 16 }}>
          <Link to="/" className="btn btn-secondary btn-sm">
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>
        </div>

        {/* Hero Summary */}
        <section className="card report-hero">
          <ScoreRing score={report.matchScore} size={114} strokeWidth={10} label="ATS Fit" />

          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '1.55rem', fontWeight: 800 }}>{report.jobTitle}</h1>
              <span className="pill pill-indigo">{report.companyName}</span>
            </div>
            <p style={{ color: '#cbd5e1', fontSize: '0.94rem', marginTop: 6 }}>
              {report.executiveSummary}
            </p>

            <div className="breakdown-grid">
              {breakdownItems.map((b) => (
                <div key={b.label}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                    <span style={{ color: '#94a3b8' }}>{b.label}</span>
                    <strong className="mono">{Math.round(b.value)}%</strong>
                  </div>
                  <div className="bar-track">
                    <div className="bar-fill" style={{ width: `${Math.min(100, Math.round(b.value))}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              className="btn btn-primary"
              disabled={downloadingPdf}
              onClick={handleQuickPdf}
            >
              {downloadingPdf ? <Loader2 size={16} className="spin" /> : <Download size={16} />}
              {downloadingPdf ? 'Building PDF...' : 'Export ATS PDF'}
            </button>
            <span style={{ fontSize: '0.78rem', color: '#64748b', textAlign: 'center' }}>
              Source: {report.resumeFileName}
            </span>
          </div>
        </section>

        {/* Tabs */}
        <div className="tabs">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.id)}
              >
                <Icon size={16} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Overview & Skill Gaps */}
        {activeTab === 'overview' && (
          <div style={{ display: 'grid', gap: 20 }}>
            <div className="two-col">
              <div className="card">
                <h3 className="section-title" style={{ marginBottom: 12 }}>
                  Matched Skills ({report.matchedSkills?.length || 0})
                </h3>
                <div className="pill-row">
                  {(report.matchedSkills || []).map((skill, idx) => (
                    <span key={idx} className="pill pill-green">
                      <CheckCircle2 size={13} /> {skill}
                    </span>
                  ))}
                </div>
              </div>

              <div className="card">
                <h3 className="section-title" style={{ marginBottom: 12 }}>
                  Missing ATS Keywords ({report.missingKeywords?.length || 0})
                </h3>
                <div className="pill-row">
                  {(report.missingKeywords || []).map((kw, idx) => (
                    <span key={idx} className="pill pill-rose">
                      {kw}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="card">
              <h3 className="section-title" style={{ marginBottom: 14 }}>
                Skill Gap Analysis & Action Plan
              </h3>
              <div style={{ display: 'grid', gap: 12 }}>
                {(report.skillGaps || []).map((gap, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: 14,
                      borderRadius: 10,
                      background: '#111827',
                      border: '1px solid rgba(148,163,184,0.14)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 14,
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 700, marginBottom: 4 }}>{gap.skill}</div>
                      <p style={{ fontSize: '0.88rem', color: '#cbd5e1' }}>{gap.recommendation}</p>
                    </div>
                    <span
                      className={`pill ${
                        gap.severity === 'high'
                          ? 'pill-rose'
                          : gap.severity === 'medium'
                            ? 'pill-amber'
                            : 'pill-green'
                      }`}
                      style={{ textTransform: 'uppercase', flexShrink: 0 }}
                    >
                      <AlertTriangle size={12} /> {gap.severity}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {report.strengths?.length > 0 && (
              <div className="card">
                <h3 className="section-title" style={{ marginBottom: 10 }}>
                  Resume Strengths
                </h3>
                <ul style={{ paddingLeft: 20, color: '#cbd5e1', fontSize: '0.92rem' }}>
                  {report.strengths.map((s, idx) => (
                    <li key={idx} style={{ marginBottom: 6 }}>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Topic Probability & Depth */}
        {activeTab === 'blueprint' && (
          <TopicGuidelinesTab report={report} onGuidelinesUpdated={handleGuidelinesUpdated} />
        )}

        {/* Tab 3: Interview Q&A + Mock Practice */}
        {activeTab === 'questions' && (
          <div className="two-col" style={{ alignItems: 'start' }}>
            <div>
              <h3 className="section-title" style={{ marginBottom: 14 }}>
                Technical Questions ({report.technicalQuestions?.length || 0})
              </h3>
              {(report.technicalQuestions || []).map((q, idx) => (
                <QuestionPracticeCard
                  key={q._id || idx}
                  reportId={report._id}
                  category="technical"
                  item={q}
                  index={idx}
                  onEvaluated={handleQuestionEvaluated}
                />
              ))}
            </div>

            <div>
              <h3 className="section-title" style={{ marginBottom: 14 }}>
                Behavioral Questions ({report.behavioralQuestions?.length || 0})
              </h3>
              {(report.behavioralQuestions || []).map((q, idx) => (
                <QuestionPracticeCard
                  key={q._id || idx}
                  reportId={report._id}
                  category="behavioral"
                  item={q}
                  index={idx}
                  onEvaluated={handleQuestionEvaluated}
                />
              ))}
            </div>
          </div>
        )}

        {/* Tab 3: 5-Day Prep Roadmap */}
        {activeTab === 'roadmap' && (
          <div className="roadmap-grid">
            {(report.preparationPlan || []).map((dayItem) => (
              <div key={dayItem.day} className="card">
                <span className="pill pill-indigo" style={{ marginBottom: 10 }}>
                  Day {dayItem.day}
                </span>
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: 10 }}>
                  {dayItem.focus}
                </h3>
                <ul style={{ paddingLeft: 18, color: '#cbd5e1', fontSize: '0.9rem' }}>
                  {(dayItem.tasks || []).map((task, idx) => (
                    <li key={idx} style={{ marginBottom: 6 }}>
                      {task}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}

        {/* Tab 4: ATS Resume Studio */}
        {activeTab === 'resume' && (
          <ResumeStudioTab report={report} onDraftUpdated={handleDraftUpdated} />
        )}
      </main>
    </div>
  );
}
