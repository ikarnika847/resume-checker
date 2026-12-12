import { Compass, Flame, Layers, Loader2, RefreshCw, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { analysisService } from '../services/analysis.service.js';
import { getApiErrorMessage } from '../services/api.js';

const PROBABILITY_META = {
  high: { label: 'High Probability', pillClass: 'pill-rose', rank: 0 },
  medium: { label: 'Medium Probability', pillClass: 'pill-amber', rank: 1 },
  low: { label: 'Low Probability', pillClass: 'pill-green', rank: 2 },
};

const DEPTH_META = {
  'deep-dive': {
    label: 'Deep-Dive Grilling',
    hint: 'Expect code-level, edge-case & architecture questions',
    pillClass: 'pill-indigo',
  },
  practical: {
    label: 'Practical / Hands-On',
    hint: 'Expect implementation patterns & problem solving',
    pillClass: 'pill-amber',
  },
  'high-level': {
    label: 'High-Level Conceptual',
    hint: 'Expect overview / "how does it fit" questions only',
    pillClass: 'pill-green',
  },
};

export function TopicGuidelinesTab({ report, onGuidelinesUpdated }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const guidelines = [...(report.interviewTopicGuidelines || [])].sort((a, b) => {
    const rankA = PROBABILITY_META[a.probability]?.rank ?? 3;
    const rankB = PROBABILITY_META[b.probability]?.rank ?? 3;
    if (rankA !== rankB) return rankA - rankB;
    return (b.questionSharePercent || 0) - (a.questionSharePercent || 0);
  });

  const handleGenerate = async (regenerate = false) => {
    setError('');
    setLoading(true);
    try {
      const updated = await analysisService.generateTopicGuidelines(report._id, regenerate);
      onGuidelinesUpdated(updated);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  if (guidelines.length === 0) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '44px 24px' }}>
        <Compass size={34} color="#6366f1" style={{ marginBottom: 12 }} />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>
          Interview Topic Probability & Depth Blueprint
        </h3>
        <p style={{ color: '#94a3b8', maxWidth: 540, margin: '0 auto 20px', fontSize: '0.93rem' }}>
          Analyze your resume alongside this job description to see which topics are most likely to
          be asked, and whether interviewers will probe <strong>deep-dive internals</strong> or keep
          it <strong>high-level</strong>.
        </p>
        {error && <div className="alert-error">{error}</div>}
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading}
          onClick={() => handleGenerate(false)}
        >
          {loading ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
          {loading ? 'Generating Topic Blueprint...' : 'Generate Topic Probability Blueprint'}
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="card">
        <div className="section-header" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
          <div>
            <h3 className="section-title">Interview Topic Blueprint (Resume × JD Weighted)</h3>
            <p style={{ fontSize: '0.86rem', color: '#94a3b8', marginTop: 2 }}>
              Prioritize high-probability deep-dive topics first, and keep missing/nice-to-have skills
              at a clean conceptual level.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={loading}
            onClick={() => handleGenerate(true)}
          >
            {loading ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />}
            {loading ? 'Refreshing...' : 'Refresh Blueprint'}
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <div className="pill-row">
          <span className="pill pill-indigo">
            <Layers size={13} /> Deep-Dive = Resume + JD Strong Overlap
          </span>
          <span className="pill pill-amber">
            <Flame size={13} /> Practical = Core Implementation
          </span>
          <span className="pill pill-green">
            <Compass size={13} /> High-Level = JD Gap / Conceptual Overview
          </span>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 14 }}>
        {guidelines.map((item, idx) => {
          const prob = PROBABILITY_META[item.probability] || PROBABILITY_META.medium;
          const depth = DEPTH_META[item.depthLevel] || DEPTH_META.practical;
          const share = Math.max(0, Math.min(100, Math.round(item.questionSharePercent || 0)));

          return (
            <div key={idx} className="card" style={{ padding: 20 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  gap: 12,
                  flexWrap: 'wrap',
                  marginBottom: 10,
                }}
              >
                <div>
                  <h4 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{item.topic}</h4>
                  <span style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{depth.hint}</span>
                </div>

                <div className="pill-row">
                  <span className={`pill ${prob.pillClass}`}>{prob.label}</span>
                  <span className={`pill ${depth.pillClass}`}>{depth.label}</span>
                  {share > 0 && <span className="pill pill-indigo mono">~{share}% weight</span>}
                </div>
              </div>

              {share > 0 && (
                <div className="bar-track" style={{ marginBottom: 12 }}>
                  <div className="bar-fill" style={{ width: `${share}%` }} />
                </div>
              )}

              <p style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: 12 }}>
                {item.reason}
              </p>

              {item.focusSubtopics?.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: '0.78rem',
                      fontWeight: 700,
                      color: '#94a3b8',
                      marginBottom: 6,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    Focus Subtopics
                  </div>
                  <div className="pill-row">
                    {item.focusSubtopics.map((sub, sIdx) => (
                      <span
                        key={sIdx}
                        className="pill"
                        style={{
                          background: '#111827',
                          border: '1px solid rgba(148,163,184,0.2)',
                          color: '#e2e8f0',
                        }}
                      >
                        {sub}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
