import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const Layout = ({ children, user, onLogout }) => {
  const location = useLocation();

  const handleLogout = () => {
    localStorage.clear();
    if (onLogout) onLogout();
    window.location.href = '/login';
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  const getMenuItems = () => {
    if (user?.role === 'admin') {
      return [
        { path: '/admin', icon: 'bi-speedometer2', label: 'Dashboard' },
        { path: '/admin/tickets', icon: 'bi-ticket-perforated', label: 'All Tickets' },
        { path: '/admin/users', icon: 'bi-people', label: 'Users' },
        { path: '/admin/agents', icon: 'bi-headset', label: 'Agents' },
        { path: '/admin/categories', icon: 'bi-tags', label: 'Categories' },
        { path: '/admin/reports', icon: 'bi-graph-up', label: 'Reports' },
        { path: '/', icon: 'bi-info-circle', label: 'System Info' },
      ];
    } else if (user?.role === 'agent') {
      return [
        { path: '/agent', icon: 'bi-speedometer2', label: 'Dashboard' },
        { path: '/agent/tickets', icon: 'bi-list-ul', label: 'My Tickets' },
        { path: '/agent/profile', icon: 'bi-person', label: 'Profile' },
      ];
    } else {
      return [
        { path: '/customer', icon: 'bi-plus-circle', label: 'New Ticket' },
        { path: '/customer/knowledge', icon: 'bi-journal-bookmark-fill', label: 'Knowledge Base' },
        { path: '/customer/tickets', icon: 'bi-list-ul', label: 'My Tickets' },
        { path: '/customer/profile', icon: 'bi-person', label: 'Profile' },
      ];
    }
  };

  const menuItems = getMenuItems();

  return (
    <div className="container-fluid p-0 overflow-hidden">
      <div className="d-flex flex-nowrap" style={{ minHeight: '100vh' }}>
        {/* Sidebar */}
        <div className="d-flex flex-column flex-shrink-0 p-3 text-white sidebar" style={{ width: '280px', background: '#04289e', position: 'fixed', height: '100vh', overflowY: 'auto' }}>
          <div className="text-center mt-3 mb-4">
            <img
              src="/logo.png"
              alt="TickNet Logo"
              style={{
                width: '180px',
                height: 'auto',
                objectFit: 'contain',
                display: 'block',
                margin: '0 auto'
              }}
            />
          </div>
          <hr className="border-secondary opacity-50 my-3" />
          <ul className="nav nav-pills flex-column mb-auto sidebar-nav">
            {menuItems.map((item) => (
              <li className="nav-item mb-1" key={item.path}>
                <Link to={item.path} className={`nav-link text-white d-flex align-items-center py-2 px-3 rounded-3 sidebar-link ${location.pathname === item.path ? 'active' : ''}`}>
                  <i className={`bi ${item.icon} me-3 fs-5`}></i>
                  <span>{item.label}</span>
                  {location.pathname === item.path && <i className="bi bi-check-circle-fill ms-auto fs-6 opacity-50"></i>}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Main Content */}
        <div className="flex-grow-1" style={{ marginLeft: '280px', background: '#f4f6f9', minHeight: '100vh' }}>
          <nav className="navbar navbar-expand-lg bg-white px-4 shadow-sm sticky-top" style={{ zIndex: 1020 }}>
            <div className="container-fluid">
              <span className="navbar-brand mb-0 h1 text-capitalize">{user?.role} Dashboard</span>
              <div className="d-flex align-items-center">
                <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', fontWeight: 'bold', fontSize: '18px' }}>
                  {getInitials(user?.name)}
                </div>
                <div className="ms-3 ps-3 border-start">
                  <span className="text-muted small d-block">Welcome,</span>
                  <strong className="text-primary">{user?.name || 'User'}</strong>
                </div>
                <button onClick={handleLogout} className="btn btn-outline-danger btn-sm ms-3 rounded-pill px-3">
                  <i className="bi bi-box-arrow-right me-1"></i>Logout
                </button>
              </div>
            </div>
          </nav>
          <div className="p-4">{children}</div>
        </div>
      </div>

      <style>{`
        .sidebar-link { transition: all 0.3s ease; cursor: pointer; }
                .sidebar-link.active { background-color: #2d3548 !important; }
        .sidebar::-webkit-scrollbar { width: 5px; }
        .sidebar::-webkit-scrollbar-track { background: #1E3A8A; }
        .sidebar::-webkit-scrollbar-thumb { background: #3B82F6; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default Layout;