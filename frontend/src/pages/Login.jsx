import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { login, getProfile } from '../services/api';

const Login = ({ onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const res = await login(email, password);

      if (res.data.success) {
        const { token, user } = res.data;

        localStorage.setItem('token', token);
        localStorage.setItem('user', JSON.stringify(user));

        // Fetch full profile with profile picture
        const profileRes = await getProfile();
        if (profileRes.data.success) {
          const userWithPicture = profileRes.data.user;
          localStorage.setItem('user', JSON.stringify(userWithPicture));
          if (onLogin) onLogin(userWithPicture);
        } else {
          if (onLogin) onLogin(user);
        }

        // Redirect based on role
        if (user.role === 'admin') {
          navigate('/admin');
        } else if (user.role === 'agent') {
          navigate('/agent');
        } else {
          navigate('/customer');
        }
      } else {
        setError(res.data.message || 'Login failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex justify-content-center align-items-center vh-100" style={{ background: '#f4f6f9' }}>
      <div className="card border-0 shadow-lg" style={{ width: '400px', borderRadius: '15px' }}>
        <div className="card-body p-4">
          <div className="text-center mb-4">
            <h3 className="fw-bold mt-2">Welcome Back</h3>
            <p className="text-muted small">Login to your account</p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Email Address</label>
              <input
                type="email"
                className="form-control"
                style={{ border: '2px solid #0d6efd', borderRadius: '8px', padding: '12px' }}
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-semibold">Password</label>
              <div className="input-group">
                <input
                  type={showPassword ? 'text' : 'password'}
                  className="form-control"
                  style={{ border: '2px solid #0d6efd', borderRadius: '8px 0 0 8px', padding: '12px' }}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
                <button
                  className="btn btn-outline-primary"
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  style={{ border: '2px solid #0d6efd', borderLeft: 'none', borderRadius: '0 8px 8px 0' }}
                >
                  <i className={`bi ${showPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                </button>
              </div>
            </div>

            <div className="text-end mb-3">
              <Link to="/forgot-password" className="small text-decoration-none">Forgot Password?</Link>
            </div>

            {error && <div className="alert alert-danger py-2 small">{error}</div>}

            <button type="submit" className="btn btn-primary w-100 py-2 rounded-pill" disabled={loading}>
              {loading ? <span className="spinner-border spinner-border-sm me-2"></span> : null}
              {loading ? 'Logging in...' : 'Login'}
            </button>

            <div className="text-center mt-3">
              <span className="small">Don't have an account? </span>
              <Link to="/register" className="small text-decoration-none fw-bold">Create Account</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
