import { FileCheck2, Loader2, ShieldCheck, Sparkles, Target } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage } from '../services/api.js';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login({ email, password });
      navigate('/');
    } catch (err) {
      setError(getApiErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-shell">
      <section className="auth-hero">
        <div>
          <div className="brand">
            <span className="brand-icon">
              <Sparkles size={18} />
            </span>
            <span>ResumePulse AI</span>
          </div>
          <h1>Beat ATS filters. Master your next technical interview.</h1>
          <p style={{ color: '#94a3b8', fontSize: '1.02rem', maxWidth: 480 }}>
            Upload your resume and target job description to uncover skill gaps, practice AI-graded
            mock answers, and export a tailored ATS-ready PDF.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <Target size={20} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>ATS Match & Skill Gap Breakdown</strong>
                <p style={{ fontSize: '0.86rem', color: '#94a3b8' }}>
                  4-dimension match scoring with severity-ranked skill gaps and missing keywords.
                </p>
              </div>
            </div>
            <div className="auth-feature-item">
              <FileCheck2 size={20} color="#6366f1" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Mock Answer Evaluator & ATS PDF Studio</strong>
                <p style={{ fontSize: '0.86rem', color: '#94a3b8' }}>
                  Get instant AI feedback on your interview answers and compile tailored PDFs via Puppeteer.
                </p>
              </div>
            </div>
            <div className="auth-feature-item">
              <ShieldCheck size={20} color="#f59e0b" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Production-Hardened Security</strong>
                <p style={{ fontSize: '0.86rem', color: '#94a3b8' }}>
                  HttpOnly JWT cookies, MongoDB token blacklisting, Zod validation, and rate limiting.
                </p>
              </div>
            </div>
          </div>
        </div>
        <p style={{ fontSize: '0.82rem', color: '#64748b' }}>
          Built with React, Node.js, Express, MongoDB, Google Gemini & Puppeteer
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="card auth-card">
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 6 }}>Welcome back</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: 22 }}>
            Sign in to access your saved resume analyses and interview workspace.
          </p>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="login-email">Email Address</label>
              <input
                id="login-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="input"
                placeholder="Enter your password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? <Loader2 size={16} className="spin" /> : null}
              {submitting ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.88rem', color: '#94a3b8' }}>
            New to ResumePulse AI?{' '}
            <Link to="/register" style={{ color: '#10b981', fontWeight: 600 }}>
              Create an account
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
