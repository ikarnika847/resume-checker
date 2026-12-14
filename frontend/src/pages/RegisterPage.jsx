import { FileCheck2, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';
import { getApiErrorMessage } from '../services/api.js';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    targetRole: 'Full Stack Developer',
    experienceLevel: '1-2-years',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await register(form);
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
          <h1>Prep smarter for every role you apply to.</h1>
          <p style={{ color: '#98a4b7', fontSize: '1rem', maxWidth: 460 }}>
            Keep all your resume checks, skill gaps, study plans, and mock interview answers in one
            workspace.
          </p>
        </div>
        <p style={{ fontSize: '0.82rem', color: '#6c798e' }}>
          Cookie-based JWT sessions • Built for job seekers & developers
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="card auth-card">
          <h2 style={{ fontSize: '1.45rem', fontWeight: 700, marginBottom: 6 }}>Create your account</h2>
          <p style={{ color: '#98a4b7', fontSize: '0.89rem', marginBottom: 20 }}>
            Add your target role so feedback matches your experience level.
          </p>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                className="input"
                placeholder="e.g. Rohan Verma"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email</label>
              <input
                id="reg-email"
                type="email"
                className="input"
                placeholder="you@example.com"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>

            <div className="two-col">
              <div className="field">
                <label htmlFor="reg-role">Target Role</label>
                <input
                  id="reg-role"
                  className="input"
                  placeholder="Backend Developer"
                  value={form.targetRole}
                  onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                />
              </div>
              <div className="field">
                <label htmlFor="reg-exp">Experience</label>
                <select
                  id="reg-exp"
                  className="select"
                  value={form.experienceLevel}
                  onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                >
                  <option value="fresher">Fresher (0 yr)</option>
                  <option value="1-2-years">1–2 Years</option>
                  <option value="3-5-years">3–5 Years</option>
                  <option value="senior">5+ Years</option>
                </select>
              </div>
            </div>

            <div className="field">
              <label htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                type="password"
                className="input"
                placeholder="At least 8 characters"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
              />
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%' }}
              disabled={submitting}
            >
              {submitting ? <Loader2 size={16} className="spin" /> : null}
              {submitting ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.87rem', color: '#98a4b7' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#10b981', fontWeight: 600 }}>
              Sign in
            </Link>
          </p>
        </div>
      </section>
    </div>
  );
}
