import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register as registerApi } from '../services/authService';
import { useAuth } from '../context/AuthContext';
import './Auth.css';

function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT' });
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const response = await registerApi(form);
      const { token, role } = response.data;
      login(token, role);
      navigate(role === 'ADMIN' ? '/admin' : '/student');
    } catch (err) {
      setError(err.response?.data || 'Registration failed');
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-brand-panel d-none d-md-flex">
        <h1>Online Examination System</h1>
        <p>Create your account to start building exams or taking them.</p>
      </div>
      <div className="auth-form-panel">
        <div className="auth-form-card">
          <h2>Register</h2>
          {error && <div className="alert alert-danger">{String(error)}</div>}
          <form onSubmit={handleSubmit}>
            <div className="auth-input-wrapper">
              <input
                className="auth-input"
                style={{ paddingLeft: '1.25rem' }}
                placeholder="Full name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
              />
            </div>
            <div className="auth-input-wrapper">
              <input
                type="email"
                className="auth-input"
                style={{ paddingLeft: '1.25rem' }}
                placeholder="Email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="auth-input-wrapper">
              <input
                type="password"
                className="auth-input"
                style={{ paddingLeft: '1.25rem' }}
                placeholder="Password"
                name="password"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
            <div className="auth-input-wrapper">
              <select
                className="auth-input"
                style={{ paddingLeft: '1.25rem' }}
                name="role"
                value={form.role}
                onChange={handleChange}
              >
                <option value="STUDENT">Student</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
            <button type="submit" className="auth-submit-btn">Register</button>
          </form>
          <p className="mt-4 text-center" style={{ color: '#c7cbd6' }}>
            Already have an account? <Link to="/login" className="auth-link">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;