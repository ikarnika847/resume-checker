import { CheckCircle2, ChevronDown, ChevronUp, Loader2, Send, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { analysisService } from '../services/analysis.service.js';
import { getApiErrorMessage } from '../services/api.js';

export function QuestionPracticeCard({ reportId, category, item, index, onEvaluated }) {
  const [showHints, setShowHints] = useState(false);
  const [answer, setAnswer] = useState(item.userAnswer || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleEvaluate = async (e) => {
    e.preventDefault();
    setError('');
    if (answer.trim().length < 15) {
      setError('Write at least 15 characters so AI can evaluate your answer properly.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await analysisService.submitMockAnswer(reportId, {
        questionId: item._id,
        category,
        userAnswer: answer.trim(),
      });
      onEvaluated(category, result.question);
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const feedback = item.aiFeedback;
  const hasScore = feedback && typeof feedback.score === 'number';

  return (
    <div className="question-card">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, marginBottom: 8 }}>
        <span className="pill pill-indigo">
          {category === 'technical' ? `Technical #${index + 1}` : `Behavioral #${index + 1}`}
        </span>
        {hasScore && (
          <span
            className={`pill ${
              feedback.score >= 75
                ? 'pill-green'
                : feedback.score >= 50
                  ? 'pill-amber'
                  : 'pill-rose'
            }`}
          >
            Answer Score: {feedback.score}/100
          </span>
        )}
      </div>

      <h4 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6 }}>{item.question}</h4>
      <p style={{ fontSize: '0.86rem', color: '#94a3b8', marginBottom: 12 }}>
        <strong style={{ color: '#cbd5e1' }}>Why they ask this:</strong> {item.intention}
      </p>

      <button
        type="button"
        className="btn btn-secondary btn-sm"
        onClick={() => setShowHints((prev) => !prev)}
        style={{ marginBottom: 12 }}
      >
        {showHints ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        {showHints ? 'Hide Key Talking Points' : 'Show Key Talking Points'}
      </button>

      {showHints && (
        <ul
          style={{
            paddingLeft: 18,
            marginBottom: 14,
            fontSize: '0.88rem',
            color: '#cbd5e1',
            background: '#111827',
            padding: '10px 14px 10px 28px',
            borderRadius: 8,
            border: '1px solid rgba(148,163,184,0.14)',
          }}
        >
          {(item.answerKeyPoints || []).map((point, idx) => (
            <li key={idx} style={{ marginBottom: 4 }}>
              {point}
            </li>
          ))}
        </ul>
      )}

      <form onSubmit={handleEvaluate}>
        <label
          htmlFor={`ans-${item._id}`}
          style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, color: '#cbd5e1', marginBottom: 6 }}
        >
          Practice Your Answer (AI Mock Evaluator)
        </label>
        <textarea
          id={`ans-${item._id}`}
          className="textarea"
          style={{ minHeight: 88, marginBottom: 10 }}
          placeholder="Type how you would answer this in the interview..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
        />
        {error && <div className="alert-error">{error}</div>}
        <button type="submit" className="btn btn-primary btn-sm" disabled={submitting}>
          {submitting ? <Loader2 size={14} className="spin" /> : <Send size={14} />}
          {submitting ? 'Evaluating Answer...' : hasScore ? 'Re-evaluate Answer' : 'Evaluate with AI'}
        </button>
      </form>

      {hasScore && (
        <div
          style={{
            marginTop: 14,
            padding: 14,
            borderRadius: 10,
            background: '#111827',
            border: '1px solid rgba(16, 185, 129, 0.25)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontWeight: 700, fontSize: '0.88rem', color: '#34d399' }}>
            <Sparkles size={15} />
            AI Feedback Breakdown
          </div>

          {feedback.strengths?.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#6ee7b7', marginBottom: 3 }}>
                What worked well:
              </div>
              <ul style={{ paddingLeft: 18, fontSize: '0.85rem', color: '#cbd5e1' }}>
                {feedback.strengths.map((s, idx) => (
                  <li key={idx}>{s}</li>
                ))}
              </ul>
            </div>
          )}

          {feedback.improvements?.length > 0 && (
            <div style={{ marginBottom: 8 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#fbbf24', marginBottom: 3 }}>
                How to make it stronger:
              </div>
              <ul style={{ paddingLeft: 18, fontSize: '0.85rem', color: '#cbd5e1' }}>
                {feedback.improvements.map((imp, idx) => (
                  <li key={idx}>{imp}</li>
                ))}
              </ul>
            </div>
          )}

          {feedback.modelAnswer && (
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid rgba(148,163,184,0.14)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.8rem', fontWeight: 700, color: '#a5b4fc', marginBottom: 4 }}>
                <CheckCircle2 size={14} />
                Polished Sample Answer:
              </div>
              <p style={{ fontSize: '0.85rem', color: '#e2e8f0' }}>{feedback.modelAnswer}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
