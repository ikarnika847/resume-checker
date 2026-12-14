import { Compass, FileCheck2, FileDown, Loader2, Target } from 'lucide-react';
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
              <FileCheck2 size={18} />
            </span>
            <span>ResumePulse</span>
          </div>
          <h1>Check your resume against any job description.</h1>
          <p style={{ color: '#98a4b7', fontSize: '1rem', maxWidth: 460 }}>
            Upload your resume and paste a job post to see what matches, which keywords are
            missing, and what interviewers are most likely to ask you.
          </p>

          <div className="auth-features">
            <div className="auth-feature-item">
              <Target size={19} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Clear Match Score & Missing Skills</strong>
                <p style={{ fontSize: '0.85rem', color: '#98a4b7' }}>
                  Spot gaps between your resume and the job post before you apply.
                </p>
              </div>
            </div>
            <div className="auth-feature-item">
              <Compass size={19} color="#5b7cfa" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Topic Guide & Practice Answers</strong>
                <p style={{ fontSize: '0.85rem', color: '#98a4b7' }}>
                  Know which topics will be asked in detail vs. basics, and test your answers.
                </p>
              </div>
            </div>
            <div className="auth-feature-item">
              <FileDown size={19} color="#eab308" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Clean PDF Resume Builder</strong>
                <p style={{ fontSize: '0.85rem', color: '#98a4b7' }}>
                  Edit a role-specific draft of your resume and export a clean single-column PDF.
                </p>
              </div>
            </div>
          </div>
        </div>
        <p style={{ fontSize: '0.82rem', color: '#6c798e' }}>
          Built with React, Node.js, Express, MongoDB & Puppeteer
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="card auth-card">
          <h2 style={{ fontSize: '1.45rem', fontWeight: 700, marginBottom: 6 }}>Sign in</h2>
          <p style={{ color: '#98a4b7', fontSize: '0.89rem', marginBottom: 22 }}>
            Open your saved resume checks and interview practice notes.
          </p>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="login-email">Email</label>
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

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting ? <Loader2 size={16} className="spin" /> : null}
              {submitting ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.87rem', color: '#98a4b7' }}>
            Don&apos;t have an account?{' '}
            <Link to="/register" style={{ color: '#10b981', fontWeight: 600 }}>
              Create one
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
