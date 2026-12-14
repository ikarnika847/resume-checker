import { Compass, Flame, Layers, Loader2, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import { analysisService } from '../services/analysis.service.js';
import { getApiErrorMessage } from '../services/api.js';

const PROBABILITY_META = {
  high: { label: 'Very Likely', pillClass: 'pill-rose', rank: 0 },
  medium: { label: 'Possible', pillClass: 'pill-amber', rank: 1 },
  low: { label: 'Less Likely', pillClass: 'pill-green', rank: 2 },
};

const DEPTH_META = {
  'deep-dive': {
    label: 'In-Depth',
    hint: 'Expect code-level follow-ups, edge cases, and trade-offs',
    pillClass: 'pill-indigo',
  },
  practical: {
    label: 'Hands-On',
    hint: 'Expect practical coding and common patterns',
    pillClass: 'pill-amber',
  },
  'high-level': {
    label: 'Basics Only',
    hint: 'Expect conceptual overview questions rather than deep internals',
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
      <div className="card" style={{ textAlign: 'center', padding: '42px 24px' }}>
        <Compass size={32} color="#5b7cfa" style={{ marginBottom: 12 }} />
        <h3 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: 8 }}>
          What They&apos;ll Likely Ask
        </h3>
        <p style={{ color: '#98a4b7', maxWidth: 520, margin: '0 auto 20px', fontSize: '0.92rem' }}>
          Compare your resume skills against this job post to see which topics are most likely to
          come up, and whether the interviewer will go <strong>in-depth</strong> or stick to{' '}
          <strong>basics</strong>.
        </p>
        {error && <div className="alert-error">{error}</div>}
        <button
          type="button"
          className="btn btn-primary"
          disabled={loading}
          onClick={() => handleGenerate(false)}
        >
          {loading ? <Loader2 size={16} className="spin" /> : <Compass size={16} />}
          {loading ? 'Building topic guide...' : 'Build Topic Guide'}
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="card">
        <div className="section-header" style={{ flexWrap: 'wrap', marginBottom: 12 }}>
          <div>
            <h3 className="section-title">Likely Interview Topics</h3>
            <p style={{ fontSize: '0.85rem', color: '#98a4b7', marginTop: 2 }}>
              Spend most of your prep time on the high-probability, in-depth topics at the top.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={loading}
            onClick={() => handleGenerate(true)}
          >
            {loading ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />}
            {loading ? 'Updating...' : 'Refresh Guide'}
          </button>
        </div>

        {error && <div className="alert-error">{error}</div>}

        <div className="pill-row">
          <span className="pill pill-indigo">
            <Layers size={13} /> In-Depth = On your resume &amp; in the job post
          </span>
          <span className="pill pill-amber">
            <Flame size={13} /> Hands-On = Core coding &amp; practical skills
          </span>
          <span className="pill pill-green">
            <Compass size={13} /> Basics Only = In job post, light on your resume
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
                  <h4 style={{ fontSize: '1.02rem', fontWeight: 700 }}>{item.topic}</h4>
                  <span style={{ fontSize: '0.8rem', color: '#98a4b7' }}>{depth.hint}</span>
                </div>

                <div className="pill-row">
                  <span className={`pill ${prob.pillClass}`}>{prob.label}</span>
                  <span className={`pill ${depth.pillClass}`}>{depth.label}</span>
                  {share > 0 && <span className="pill pill-indigo mono">~{share}% of round</span>}
                </div>
              </div>

              {share > 0 && (
                <div className="bar-track" style={{ marginBottom: 12 }}>
                  <div className="bar-fill" style={{ width: `${share}%` }} />
                </div>
              )}

              <p style={{ fontSize: '0.89rem', color: '#cbd5e1', marginBottom: 12 }}>
                {item.reason}
              </p>

              {item.focusSubtopics?.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: '0.76rem',
                      fontWeight: 700,
                      color: '#98a4b7',
                      marginBottom: 6,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                    }}
                  >
                    Topics to revise
                  </div>
                  <div className="pill-row">
                    {item.focusSubtopics.map((sub, sIdx) => (
                      <span
                        key={sIdx}
                        className="pill"
                        style={{
                          background: '#121720',
                          border: '1px solid #283141',
                          color: '#eef2f6',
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
