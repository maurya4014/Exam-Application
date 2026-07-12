import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login as loginApi } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await loginApi({ email, password });
      const { token, role } = response.data;
      login(token, role);
      navigate(role === 'ADMIN' ? '/admin' : '/student');
    } catch (err) {
      setError(err.response?.data || 'Login failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand-panel d-none d-md-flex">
        <h1>Online Examination System</h1>
        <p>Create, publish, and take exams — with results graded the moment you submit.</p>
      </div>
      <div className="auth-form-panel">
        <div className="auth-form-card">
          <h2>Login</h2>
          {error && <div className="alert alert-danger">{String(error)}</div>}
          <form onSubmit={handleSubmit}>
            <div className="auth-input-wrapper">
              <span className="icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="5" width="18" height="14" rx="2" />
                  <path d="M3 7l9 6 9-6" />
                </svg>
              </span>
              <input
                type="email"
                className="auth-input"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="auth-input-wrapper">
              <span className="icon">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="5" y="11" width="14" height="9" rx="2" />
                  <path d="M8 11V7a4 4 0 118 0v4" />
                </svg>
              </span>
              <input
                type="password"
                className="auth-input"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="auth-submit-btn">Login</button>
          </form>
          <p className="mt-4 text-center" style={{ color: '#c7cbd6' }}>
            Don't have an account? <Link to="/register" className="auth-link">Register</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;