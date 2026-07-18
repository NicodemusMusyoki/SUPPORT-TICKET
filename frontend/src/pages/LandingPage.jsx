import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div>
      {/* Navigation */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm">
        <div className="container">
          <a className="navbar-brand" href="/">
            <i className="bi bi-ticket-perforated text-primary"></i>
            SupportTicket
          </a>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarNav">
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav ms-auto">
              <li className="nav-item">
                <a className="nav-link" href="#features">Features</a>
              </li>
              <li className="nav-item">
                <a className="nav-link" href="#pricing">Pricing</a>
              </li>
              <li className="nav-item">
                <Link className="btn btn-outline-primary me-2" to="/login">Login</Link>
              </li>
              <li className="nav-item">
                <Link className="btn btn-primary" to="/register">Sign Up</Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero-section" style={{ background: 'linear-gradient(135deg, #667eea 0%, #4510d6 100%)', color: 'white', padding: '100px 0' }}>
        <div className="container text-center">
          <h1 className="display-4 fw-bold mb-4">Customer Support Ticketing System</h1>
          <p className="lead mb-4">Manage all your customer queries, complaints, and requests in one place. Track, prioritize, and resolve issues efficiently.</p>
          <div className="d-grid gap-2 d-sm-flex justify-content-sm-center">
            <Link to="/register" className="btn btn-light btn-lg px-4 gap-3">Get Started Free</Link>
            <a href="#features" className="btn btn-outline-light btn-lg px-4">Learn More</a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" style={{ background: '#f4f6f9' }} className="py-5">
        <div className="container">
          <h2 className="text-center fw-bold mb-5">Powerful Features for Your Support Team</h2>
          <div className="row g-4">
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ transition: 'transform 0.3s' }}>
                <div className="mb-3">
                  <i className="bi bi-ticket-perforated fs-1 text-primary"></i>
                </div>
                <h5 className="fw-bold">Ticket Management</h5>
                <p className="text-muted">Create, track, and manage support tickets efficiently with our intuitive interface.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ transition: 'transform 0.3s' }}>
                <div className="mb-3">
                  <i className="bi bi-speedometer2 fs-1 text-primary"></i>
                </div>
                <h5 className="fw-bold">Priority System</h5>
                <p className="text-muted">Set priority levels and ensure urgent issues get immediate attention.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ transition: 'transform 0.3s' }}>
                <div className="mb-3">
                  <i className="bi bi-people fs-1 text-primary"></i>
                </div>
                <h5 className="fw-bold">Team Collaboration</h5>
                <p className="text-muted">Internal notes and assignments make team collaboration seamless.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ transition: 'transform 0.3s' }}>
                <div className="mb-3">
                  <i className="bi bi-envelope fs-1 text-primary"></i>
                </div>
                <h5 className="fw-bold">Engaging messaging</h5>
                <p className="text-muted">Good communication channel for admins, agents and customers</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ transition: 'transform 0.3s' }}>
                <div className="mb-3">
                  <i className="bi bi-graph-up fs-1 text-primary"></i>
                </div>
                <h5 className="fw-bold">Analytics & Reports</h5>
                <p className="text-muted">Track response times, resolution rates, and agent performance.</p>
              </div>
            </div>
            <div className="col-md-4">
              <div className="card h-100 border-0 shadow-sm text-center p-4" style={{ transition: 'transform 0.3s' }}>
                <div className="mb-3">
                  <i className="bi bi-shield-check fs-1 text-primary"></i>
                </div>
                <h5 className="fw-bold">SLA Management</h5>
                <p className="text-muted">Set and track Service Level Agreements automatically.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-5 bg-white">
        <div className="container">
          <h2 className="text-center fw-bold mb-5">How It Works</h2>
          <div className="row">
            <div className="col-md-3 text-center">
              <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                <span className="h3 mb-0">1</span>
              </div>
              <h5>Customer submits request</h5>
              <p className="text-muted">Through email, web form, or chat</p>
            </div>
            <div className="col-md-3 text-center">
              <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                <span className="h3 mb-0">2</span>
              </div>
              <h5>Ticket created</h5>
              <p className="text-muted">Auto-categorized and prioritized</p>
            </div>
            <div className="col-md-3 text-center">
              <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                <span className="h3 mb-0">3</span>
              </div>
              <h5>Agent resolves</h5>
              <p className="text-muted">Assigned and works on the issue</p>
            </div>
            <div className="col-md-3 text-center">
              <div className="rounded-circle bg-primary text-white d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '60px', height: '60px' }}>
                <span className="h3 mb-0">4</span>
              </div>
              <h5>Ticket closed</h5>
              <p className="text-muted">Customer notified and rated</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-dark text-white py-4">
        <div className="container text-center">
          <p className="mb-0">&copy; 2024 SupportTicket System. All rights reserved.</p>
        </div>
      </footer>

      <style>{`
        .card:hover {
          transform: translateY(-5px);
        }
      `}</style>
    </div>
  );
};

export default LandingPage;