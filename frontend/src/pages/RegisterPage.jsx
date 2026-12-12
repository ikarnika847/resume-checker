import { Loader2, Sparkles } from 'lucide-react';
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
              <Sparkles size={18} />
            </span>
            <span>ResumePulse AI</span>
          </div>
          <h1>Turn your resume into an interview-winning narrative.</h1>
          <p style={{ color: '#94a3b8', fontSize: '1.02rem', maxWidth: 480 }}>
            Create your free workspace to analyze resumes against real job descriptions, detect
            missing skills, and prepare with role-specific AI mock evaluations.
          </p>
        </div>
        <p style={{ fontSize: '0.82rem', color: '#64748b' }}>
          Secure JWT + Token Blacklisting • Powered by Google Gemini
        </p>
      </section>

      <section className="auth-form-panel">
        <div className="card auth-card">
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: 6 }}>Create account</h2>
          <p style={{ color: '#94a3b8', fontSize: '0.9rem', marginBottom: 20 }}>
            Set up your target role so analyses are calibrated to your experience.
          </p>

          {error && <div className="alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="field">
              <label htmlFor="reg-name">Full Name</label>
              <input
                id="reg-name"
                className="input"
                placeholder="Aarav Sharma"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>

            <div className="field">
              <label htmlFor="reg-email">Email Address</label>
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
                  placeholder="Backend Engineer"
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

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? <Loader2 size={16} className="spin" /> : null}
              {submitting ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <p style={{ marginTop: 18, textAlign: 'center', fontSize: '0.88rem', color: '#94a3b8' }}>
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
