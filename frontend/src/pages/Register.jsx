import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { register } from '../services/api';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showTermsModal, setShowTermsModal] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    
    if (!agreeTerms) {
      setError('You must agree to the Terms and Conditions');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const res = await register({ name, email, password, company, phone });
      
      if (res.data.success) {
        setSuccess('Account created! Redirecting to login...');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(res.data.message || 'Registration failed');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="d-flex justify-content-center align-items-center vh-100" style={{ background: '#f4f6f9' }}>
        <div className="card border-0 shadow-lg" style={{ width: '420px', borderRadius: '12px' }}>
          <div className="card-body p-4">
            <div className="text-center mb-3">
              <i className="bi bi-person-plus text-primary" style={{ fontSize: '2rem' }}></i>
              <h4 className="fw-bold mt-1">Create Account</h4>
              <p className="text-muted small">Register as a customer</p>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="mb-2">
                <input 
                  type="text" 
                  className="form-control" 
                  style={{ border: '2px solid #0d6efd', borderRadius: '8px', padding: '10px 12px', fontSize: '14px' }}
                  placeholder="Full Name"
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  required 
                />
              </div>
              
              <div className="mb-2">
                <input 
                  type="email" 
                  className="form-control" 
                  style={{ border: '2px solid #0d6efd', borderRadius: '8px', padding: '10px 12px', fontSize: '14px' }}
                  placeholder="Email Address"
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  required 
                />
              </div>
              
              <div className="mb-2">
                <div className="input-group">
                  <input 
                    type={showPassword ? 'text' : 'password'} 
                    className="form-control" 
                    style={{ border: '2px solid #0d6efd', borderRadius: '8px 0 0 8px', padding: '10px 12px', fontSize: '14px' }}
                    placeholder="Password (min 6 characters)"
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
              
              <div className="mb-2">
                <div className="input-group">
                  <input 
                    type={showConfirmPassword ? 'text' : 'password'} 
                    className="form-control" 
                    style={{ border: '2px solid #0d6efd', borderRadius: '8px 0 0 8px', padding: '10px 12px', fontSize: '14px' }}
                    placeholder="Confirm Password"
                    value={confirmPassword} 
                    onChange={(e) => setConfirmPassword(e.target.value)} 
                    required 
                  />
                  <button 
                    className="btn btn-outline-primary" 
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    style={{ border: '2px solid #0d6efd', borderLeft: 'none', borderRadius: '0 8px 8px 0' }}
                  >
                    <i className={`bi ${showConfirmPassword ? 'bi-eye-slash' : 'bi-eye'}`}></i>
                  </button>
                </div>
              </div>
              
              <div className="row">
                <div className="col-md-6 mb-2">
                  <input 
                    type="text" 
                    className="form-control" 
                    style={{ border: '2px solid #0d6efd', borderRadius: '8px', padding: '10px 12px', fontSize: '14px' }}
                    placeholder="Company (Optional)"
                    value={company} 
                    onChange={(e) => setCompany(e.target.value)} 
                  />
                </div>
                <div className="col-md-6 mb-2">
                  <input 
                    type="tel" 
                    className="form-control" 
                    style={{ border: '2px solid #0d6efd', borderRadius: '8px', padding: '10px 12px', fontSize: '14px' }}
                    placeholder="Phone (Optional)"
                    value={phone} 
                    onChange={(e) => setPhone(e.target.value)} 
                  />
                </div>
              </div>
              
              <div className="form-check mb-3">
                <input 
                  type="checkbox" 
                  className="form-check-input" 
                  id="agreeTerms" 
                  checked={agreeTerms} 
                  onChange={(e) => setAgreeTerms(e.target.checked)} 
                />
                <label className="form-check-label small" htmlFor="agreeTerms">
                  I agree to the <Link to="#" onClick={(e) => { e.preventDefault(); setShowTermsModal(true); }} className="text-primary">Terms & Conditions</Link>
                </label>
              </div>
              
              {error && <div className="alert alert-danger py-1 small text-center mb-2">{error}</div>}
              {success && <div className="alert alert-success py-1 small text-center mb-2">{success}</div>}
              
              <button type="submit" className="btn btn-primary w-100 py-2 rounded-pill" disabled={loading} style={{ fontSize: '14px' }}>
                {loading ? 'Creating...' : 'Create Account'}
              </button>
              
              <div className="text-center mt-3">
                <span className="small">Already have an account? </span>
                <Link to="/login" className="small text-decoration-none fw-bold">Login</Link>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Terms Modal */}
      {showTermsModal && (
        <div className="modal show d-block" tabIndex="-1" style={{ background: 'rgba(0,0,0,0.5)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050 }}>
          <div className="modal-dialog modal-dialog-scrollable modal-md">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white py-2">
                <h6 className="modal-title">Terms and Conditions</h6>
                <button type="button" className="btn-close btn-close-white" onClick={() => setShowTermsModal(false)}></button>
              </div>
              <div className="modal-body small" style={{ maxHeight: '400px' }}>
                <p><strong>1. Acceptance of Terms</strong><br/>By registering, you agree to these Terms.</p>
                <p><strong>2. Account Registration</strong><br/>You must provide accurate information.</p>
                <p><strong>3. Privacy Policy</strong><br/>Your data is protected and never shared.</p>
                <p><strong>4. Refund Policy</strong><br/>14-day money-back guarantee for website creation.</p>
                <p><strong>5. Contact</strong><br/>support@supportticket.com</p>
                <p className="text-muted"><em>Last updated: January 2024</em></p>
              </div>
              <div className="modal-footer py-2">
                <button className="btn btn-primary btn-sm" onClick={() => setShowTermsModal(false)}>I Understand</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Register;