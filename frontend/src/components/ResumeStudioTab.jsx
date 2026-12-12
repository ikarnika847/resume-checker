import { Download, Loader2, RefreshCw, Save, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { analysisService } from '../services/analysis.service.js';
import { getApiErrorMessage } from '../services/api.js';

export function ResumeStudioTab({ report, onDraftUpdated }) {
  const [draft, setDraft] = useState(report.tailoredResumeData || null);
  const [generating, setGenerating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const handleGenerateDraft = async (regenerate = false) => {
    setError('');
    setMessage('');
    setGenerating(true);
    try {
      const tailored = await analysisService.generateTailoredDraft(report._id, regenerate);
      setDraft(tailored);
      onDraftUpdated(tailored);
      setMessage('ATS-optimized resume draft generated. Review or edit before exporting PDF.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!draft) return;
    setError('');
    setMessage('');
    setSaving(true);
    try {
      const updated = await analysisService.updateTailoredResumeData(report._id, draft);
      setDraft(updated);
      onDraftUpdated(updated);
      setMessage('Edits saved! Your next PDF download will use this updated version.');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadPdf = async () => {
    setError('');
    setDownloading(true);
    try {
      await analysisService.downloadResumePdf(report._id);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setDownloading(false);
    }
  };

  if (!draft) {
    return (
      <div className="card" style={{ textAlign: 'center', padding: '44px 24px' }}>
        <Sparkles size={34} color="#10b981" style={{ marginBottom: 12 }} />
        <h3 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 8 }}>
          ATS Resume Studio
        </h3>
        <p style={{ color: '#94a3b8', maxWidth: 520, margin: '0 auto 20px', fontSize: '0.93rem' }}>
          Let Gemini AI restructure your resume for <strong>{report.jobTitle}</strong>, weave in
          missing ATS keywords truthfully, and render a clean single-column PDF via Puppeteer.
        </p>
        {error && <div className="alert-error">{error}</div>}
        <button
          type="button"
          className="btn btn-primary"
          disabled={generating}
          onClick={() => handleGenerateDraft(false)}
        >
          {generating ? <Loader2 size={16} className="spin" /> : <Sparkles size={16} />}
          {generating ? 'Generating ATS Draft...' : 'Generate Tailored ATS Resume'}
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="section-header" style={{ flexWrap: 'wrap' }}>
        <div>
          <h3 className="section-title">Tailored ATS Resume Editor</h3>
          <p style={{ fontSize: '0.86rem', color: '#94a3b8' }}>
            Fine-tune your AI-tailored content, save changes, and export a recruiter-ready PDF.
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={generating}
            onClick={() => handleGenerateDraft(true)}
          >
            {generating ? <Loader2 size={14} className="spin" /> : <RefreshCw size={14} />}
            Regenerate
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            disabled={downloading}
            onClick={handleDownloadPdf}
          >
            {downloading ? <Loader2 size={14} className="spin" /> : <Download size={14} />}
            {downloading ? 'Compiling PDF...' : 'Download ATS PDF'}
          </button>
        </div>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {message && <div className="alert-success">{message}</div>}

      <form onSubmit={handleSave}>
        <div className="two-col">
          <div className="field">
            <label>Full Name</label>
            <input
              className="input"
              value={draft.fullName || ''}
              onChange={(e) => setDraft({ ...draft, fullName: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Target Headline</label>
            <input
              className="input"
              value={draft.headline || ''}
              onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
            />
          </div>
        </div>

        <div className="two-col">
          <div className="field">
            <label>Email</label>
            <input
              className="input"
              value={draft.email || ''}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
            />
          </div>
          <div className="field">
            <label>Location</label>
            <input
              className="input"
              value={draft.location || ''}
              onChange={(e) => setDraft({ ...draft, location: e.target.value })}
            />
          </div>
        </div>

        <div className="field">
          <label>Professional Summary</label>
          <textarea
            className="textarea"
            value={draft.summary || ''}
            onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
          />
        </div>

        <div className="field">
          <label>Skills (comma-separated)</label>
          <input
            className="input"
            value={(draft.skills || []).join(', ')}
            onChange={(e) =>
              setDraft({
                ...draft,
                skills: e.target.value
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
          />
        </div>

        {(draft.experience || []).length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 10, color: '#cbd5e1' }}>
              Tailored Experience Preview ({draft.experience.length})
            </h4>
            {draft.experience.map((exp, idx) => (
              <div
                key={idx}
                style={{
                  background: '#111827',
                  border: '1px solid rgba(148,163,184,0.14)',
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>
                    {exp.role} — {exp.company}
                  </strong>
                  <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{exp.duration}</span>
                </div>
                <textarea
                  className="textarea"
                  style={{ minHeight: 82, fontSize: '0.86rem' }}
                  value={(exp.bullets || []).join('\n')}
                  onChange={(e) => {
                    const updatedExp = [...draft.experience];
                    updatedExp[idx] = {
                      ...exp,
                      bullets: e.target.value.split('\n').filter((b) => b.trim()),
                    };
                    setDraft({ ...draft, experience: updatedExp });
                  }}
                />
              </div>
            ))}
          </div>
        )}

        {(draft.projects || []).length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <h4 style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 10, color: '#cbd5e1' }}>
              Tailored Projects Preview ({draft.projects.length})
            </h4>
            {draft.projects.map((proj, idx) => (
              <div
                key={idx}
                style={{
                  background: '#111827',
                  border: '1px solid rgba(148,163,184,0.14)',
                  borderRadius: 10,
                  padding: 12,
                  marginBottom: 10,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <strong>{proj.name}</strong>
                  <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{proj.techStack}</span>
                </div>
                <textarea
                  className="textarea"
                  style={{ minHeight: 74, fontSize: '0.86rem' }}
                  value={(proj.bullets || []).join('\n')}
                  onChange={(e) => {
                    const updatedProjects = [...draft.projects];
                    updatedProjects[idx] = {
                      ...proj,
                      bullets: e.target.value.split('\n').filter((b) => b.trim()),
                    };
                    setDraft({ ...draft, projects: updatedProjects });
                  }}
                />
              </div>
            ))}
          </div>
        )}

        <button type="submit" className="btn btn-secondary" disabled={saving}>
          {saving ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
          {saving ? 'Saving Draft...' : 'Save Edits'}
        </button>
      </form>
    </div>
  );
}
