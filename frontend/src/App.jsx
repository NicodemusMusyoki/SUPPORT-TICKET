import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import TermsAndConditions from './pages/TermsAndConditions';
import CustomerDashboard from './pages/CustomerDashboard';
import AgentDashboard from './pages/AgentDashboard';
import AdminDashboard from './pages/AdminDashboard';
import './App.css';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    setUser(null);
  };

  // If user is logged in as admin
  if (user && user.role === 'admin') {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Navigate to="/admin" />} />
          <Route path="/admin/*" element={<AdminDashboard user={user} onLogout={handleLogout} />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<Navigate to="/admin" />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // If user is logged in as agent
  if (user && user.role === 'agent') {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Navigate to="/agent" />} />
          <Route path="/agent/*" element={<AgentDashboard user={user} onLogout={handleLogout} />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<Navigate to="/agent" />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // If user is logged in as customer
  if (user && user.role === 'customer') {
    return (
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Navigate to="/customer" />} />
          <Route path="/customer/*" element={<CustomerDashboard user={user} onLogout={handleLogout} />} />
          <Route path="/" element={<LandingPage />} />
          <Route path="*" element={<Navigate to="/customer" />} />
        </Routes>
      </BrowserRouter>
    );
  }

  // Not logged in - public routes
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login onLogin={handleLogin} />} />
        <Route path="/register" element={<Register />} />
        <Route path="/terms" element={<TermsAndConditions />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;