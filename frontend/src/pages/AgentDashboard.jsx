import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import Layout from '../components/Layout';
import { getAssignedTickets, getTicket, addTicketUpdate, updateTicketStatus, getWeeklyStats, deleteTicket, updateUserProfile } from '../services/api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

// Stats Cards Component
const StatsCards = ({ stats }) => {
  const cards = [
    { title: 'Assigned Tickets', value: stats.total, icon: 'bi-ticket', cardClass: 'stat-card-primary' },
    { title: 'Open', value: stats.open, icon: 'bi-hourglass', cardClass: 'stat-card-warning' },
    { title: 'In Progress', value: stats.in_progress, icon: 'bi-arrow-repeat', cardClass: 'stat-card-info' },
    { title: 'Resolved', value: stats.resolved, icon: 'bi-check-circle', cardClass: 'stat-card-success' },
  ];

  return (
    <div className="row g-4 mb-4">
      {cards.map((card, idx) => (
        <div className="col-md-3" key={idx}>
          <div className={`card ${card.cardClass}`} style={{ border: 'none', borderRadius: '20px', overflow: 'hidden' }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <div className="rounded-circle bg-white bg-opacity-20 d-flex align-items-center justify-content-center" style={{ width: '55px', height: '55px' }}>
                    <i className={`bi ${card.icon} fs-3 text-dark`}></i>
                  </div>
                  <div>
                    <h6 className="text-light-50 mb-1" style={{ fontSize: '0.85rem', fontWeight: '500' }}>{card.title}</h6>
                  </div>
                </div>
                <div className="rounded-circle bg-white bg-opacity-20 d-flex align-items-center justify-content-center" style={{ width: '70px', height: '70px' }}>
                  <h3 className="mb-0 fw-bold text-dark" style={{ fontSize: '1.8rem' }}>{card.value}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

// StatusPieChart Component
const StatusPieChart = ({ stats }) => {
  const data = {
    labels: ['Open', 'In Progress', 'Resolved', 'Closed'],
    datasets: [{
      data: [stats.open, stats.in_progress, stats.resolved, stats.closed],
      backgroundColor: ['#ffc107', '#0d6efd', '#198754', '#6c757d'],
      borderWidth: 0
    }]
  };
  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: { callbacks: { label: (ctx) => `${ctx.label}: ${ctx.raw} tickets` } }
    }
  };
  return <Pie data={data} options={options} />;
};

// Weekly Bar Chart
const WeeklyBarChart = ({ onWeekChange }) => {
  const [weeklyData, setWeeklyData] = useState([0, 0, 0, 0, 0, 0, 0]);
  const [dateLabels, setDateLabels] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  const [loading, setLoading] = useState(true);
  const [selectedWeek, setSelectedWeek] = useState(0);
  const [weekRange, setWeekRange] = useState('');

  const weeks = [
    { label: 'This Week', offset: 0 },
    { label: 'Last Week', offset: -1 },
    { label: '2 Weeks Ago', offset: -2 },
    { label: '3 Weeks Ago', offset: -3 },
    { label: '4 Weeks Ago', offset: -4 },
    { label: '5 Weeks Ago', offset: -5 },
    { label: '6 Weeks Ago', offset: -6 },
    { label: '7 Weeks Ago', offset: -7 },
    { label: '8 Weeks Ago', offset: -8 },
    { label: '9 Weeks Ago', offset: -9 },
    { label: '10 Weeks Ago', offset: -10 },

  ];

  const getDateLabelsForWeek = (offset) => {
    const now = new Date();
    const currentDay = now.getDay();
    const daysToMonday = currentDay === 0 ? 6 : currentDay - 1;
    const startDate = new Date(now);
    startDate.setDate(now.getDate() - daysToMonday + (offset * 7));
    const labels = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(startDate);
      date.setDate(startDate.getDate() + i);
      labels.push(date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
    }
    return labels;
  };

  const loadWeeklyStats = async (offset) => {
    setLoading(true);
    try {
      const res = await getWeeklyStats(offset);
      if (res.data.success) {
        setWeeklyData(res.data.weeklyData);
        setWeekRange(res.data.weekRange);
        setDateLabels(getDateLabelsForWeek(offset));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeeklyStats(0);
  }, []);

  const handleWeekChange = (offset) => {
    setSelectedWeek(offset);
    loadWeeklyStats(offset);
    if (onWeekChange) onWeekChange(offset);
  };

  const data = {
    labels: dateLabels,
    datasets: [{
      label: 'Tickets Created',
      data: weeklyData,
      backgroundColor: '#0d6efd',
      borderRadius: 8,
      barPercentage: 0.7
    }]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: { position: 'top' },
      tooltip: { callbacks: { label: (ctx) => `${ctx.raw} tickets` } }
    },
    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
  };

  if (loading) {
    return <div className="text-center py-4"><div className="spinner-border spinner-border-sm text-primary"></div> Loading...</div>;
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h6 className="mb-0"><i className="bi bi-calendar-week me-2"></i>Weekly Activity</h6>
        <select className="form-select form-select-sm w-auto" value={selectedWeek} onChange={(e) => handleWeekChange(parseInt(e.target.value))}>
          {weeks.map((week, idx) => <option key={idx} value={week.offset}>{week.label}</option>)}
        </select>
      </div>
      <p className="text-muted small mb-3">{weekRange}</p>
      <Bar data={data} options={options} />
    </div>
  );
};

// Profile Component
const Profile = ({ user, onUpdateProfile }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: user?.name || '', email: user?.email || '', phone: user?.phone || '', company: user?.company || '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onUpdateProfile(formData);
      alert('Profile updated successfully');
      setIsEditing(false);
    } catch (err) {
      alert('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) => {
    if (!name) return 'U';
    return name.charAt(0).toUpperCase();
  };

  return (
    <div className="card" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: 'none', overflow: 'hidden' }}>
      <div className="card-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '20px 24px' }}>
        <h5 className="text-white mb-0"><i className="bi bi-person-circle me-2"></i>My Profile</h5>
        <p className="text-white-50 mb-0 mt-1">Manage your personal information</p>
      </div>
      <div className="card-body p-4">
        <div className="text-center mb-4">
          <div className="rounded-circle d-inline-flex align-items-center justify-content-center mb-3" style={{ width: '100px', height: '100px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <span className="text-white" style={{ fontSize: '40px', fontWeight: 'bold' }}>{getInitials(user?.name)}</span>
          </div>
          {!isEditing && (<button className="btn btn-sm btn-outline-primary rounded-pill px-4" onClick={() => setIsEditing(true)}><i className="bi bi-pencil me-1"></i> Edit Profile</button>)}
        </div>
        {isEditing ? (
          <form onSubmit={handleSubmit}>
            <div className="mb-3"><label className="form-label fw-semibold">Full Name</label><input type="text" className="form-control" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required /></div>
            <div className="mb-3"><label className="form-label fw-semibold">Email Address</label><input type="email" className="form-control" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required /></div>
            <div className="mb-3"><label className="form-label fw-semibold">Phone Number</label><input type="tel" className="form-control" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} /></div>
            <div className="mb-3"><label className="form-label fw-semibold">Company</label><input type="text" className="form-control" value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} /></div>
            <div className="d-flex gap-2"><button type="submit" className="btn btn-primary px-4 rounded-pill" disabled={loading}>{loading ? 'Saving...' : 'Save Changes'}</button><button type="button" className="btn btn-secondary px-4 rounded-pill" onClick={() => setIsEditing(false)}>Cancel</button></div>
          </form>
        ) : (
          <div className="row g-3">
            <div className="col-md-6"><div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}><small className="text-muted d-block mb-1">Full Name</small><p className="mb-0 fw-semibold">{user?.name || '-'}</p></div></div>
            <div className="col-md-6"><div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}><small className="text-muted d-block mb-1">Email Address</small><p className="mb-0 fw-semibold">{user?.email || '-'}</p></div></div>
            <div className="col-md-6"><div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}><small className="text-muted d-block mb-1">Phone Number</small><p className="mb-0 fw-semibold">{user?.phone || '-'}</p></div></div>
            <div className="col-md-6"><div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}><small className="text-muted d-block mb-1">Company</small><p className="mb-0 fw-semibold">{user?.company || '-'}</p></div></div>
            <div className="col-12"><div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}><small className="text-muted d-block mb-1">Role</small><p className="mb-0"><span className="badge" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>{user?.role || 'Agent'}</span></p></div></div>
          </div>
        )}
      </div>
    </div>
  );
};

// Agent Ticket List Component - Fixed table columns
const AgentTicketList = ({ refreshTrigger }) => {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadTickets = async () => {
    try {
      const res = await getAssignedTickets();
      if (res.data.success) {
        const sorted = res.data.tickets.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setTickets(sorted);
        setFilteredTickets(sorted);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadTickets();
  }, [refreshTrigger]);

  useEffect(() => {
    let filtered = tickets;
    if (statusFilter) filtered = filtered.filter(t => t.status === statusFilter);
    if (searchQuery) {
      filtered = filtered.filter(t =>
        t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.customer_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    setFilteredTickets(filtered);
  }, [statusFilter, searchQuery, tickets]);

  const viewTicket = async (id) => {
    try {
      const res = await getTicket(id);
      if (res.data.success) {
        setSelectedTicket(res.data.ticket);
        setNewStatus(res.data.ticket.status);
        const el = document.getElementById('agentTicketModal');
        if (el && window.bootstrap) new window.bootstrap.Modal(el).show();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const addReply = async () => {
    if (!replyMessage) return;
    try {
      await addTicketUpdate(selectedTicket.id, replyMessage);
      alert('Reply sent');
      setReplyMessage('');
      const updated = await getTicket(selectedTicket.id);
      if (updated.data.success) setSelectedTicket(updated.data.ticket);
      loadTickets();
    } catch (err) {
      alert('Failed to send reply');
    }
  };

  const updateStatus = async () => {
    try {
      await updateTicketStatus(selectedTicket.id, newStatus);
      alert('Status updated');
      loadTickets();
      const updated = await getTicket(selectedTicket.id);
      if (updated.data.success) setSelectedTicket(updated.data.ticket);
    } catch (err) {
      alert('Failed to update status');
    }
  };

  const handleDeleteTicket = async (id) => {
    if (window.confirm('Delete this ticket?')) {
      try {
        await deleteTicket(id);
        alert('Ticket deleted');
        loadTickets();
      } catch (err) {
        alert('Failed to delete ticket');
      }
    }
  };

  const getStatusStyle = (status) => {
    if (status === 'open' || status === 'new' || status === 'assigned') {
      return { background: '#ffc107', color: '#000', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500', display: 'inline-block', whiteSpace: 'nowrap' };
    }
    if (status === 'in-progress' || status === 'in_progress') {
      return { background: '#0d6efd', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500', display: 'inline-block', whiteSpace: 'nowrap' };
    }
    if (status === 'resolved') {
      return { background: '#198754', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500', display: 'inline-block', whiteSpace: 'nowrap' };
    }
    if (status === 'closed') {
      return { background: '#6c757d', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500', display: 'inline-block', whiteSpace: 'nowrap' };
    }
    return { background: '#6c757d', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500', display: 'inline-block', whiteSpace: 'nowrap' };
  };

  const getPriorityClass = (priority) => {
    const classes = { 'urgent': 'priority-urgent', 'high': 'priority-high', 'medium': 'priority-medium', 'low': 'priority-low' };
    return classes[priority] || 'priority-medium';
  };

  return (
    <>
      <div className="card" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: 'none', overflow: 'hidden' }}>
        <div className="card-header" style={{ background: 'linear-gradient(135deg, #f2994a 0%, #f2c94c 100%)', border: 'none', padding: '20px 24px' }}>
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div>
              <h5 className="text-white mb-0"><i className="bi bi-list-ul me-2"></i>My Assigned Tickets</h5>
              <p className="text-white-50 mb-0 mt-1">Tickets assigned to you</p>
            </div>
            <div className="d-flex gap-2 mt-2 mt-sm-0">
              <input type="text" className="form-control" style={{ borderRadius: '12px', border: 'none', padding: '8px 16px', width: '200px' }} placeholder="Search tickets..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              <select className="form-select" style={{ borderRadius: '12px', width: '130px' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="">All</option>
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive" style={{ overflowX: 'auto' }}>
            <table className="table table-hover mb-0" style={{ minWidth: '1000px' }}>
              <thead style={{ background: '#f8f9fa' }}>
                <tr>
                  <th className="p-3" style={{ width: '60px' }}>ID</th>
                  <th className="p-3" style={{ width: '200px' }}>Subject</th>
                  <th className="p-3" style={{ width: '150px' }}>Customer</th>
                  <th className="p-3" style={{ width: '130px' }}>Category</th>
                  <th className="p-3" style={{ width: '90px' }}>Priority</th>
                  <th className="p-3" style={{ width: '100px' }}>Status</th>
                  <th className="p-3" style={{ width: '140px' }}>Created</th>
                  <th className="p-3" style={{ width: '100px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="text-center py-5">No tickets assigned to you</td>
                  </tr>
                ) : (
                  filteredTickets.map(t => (
                    <tr key={t.id}>
                      <td className="p-3">#{t.id}</td>
                      <td className="p-3" style={{ wordBreak: 'break-word' }}>{t.subject}</td>
                      <td className="p-3"><strong>{t.customer_name || 'N/A'}</strong></td>
                      <td className="p-3">{t.category || 'Uncategorized'}</td>
                      <td className="p-3"><span className={`priority-badge ${getPriorityClass(t.priority)}`}>{t.priority || 'medium'}</span></td>
                      <td className="p-3"><span style={getStatusStyle(t.status)}>{t.status?.replace('_', ' ') || 'new'}</span></td>
                      <td className="p-3">{new Date(t.created_at).toLocaleString()}</td>
                      <td className="p-3">
                        <button className="btn btn-sm btn-outline-primary rounded-pill me-1" onClick={() => viewTicket(t.id)}>
                          <i className="bi bi-eye"></i>
                        </button>
                        <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => handleDeleteTicket(t.id)}>
                          <i className="bi bi-trash"></i>
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedTicket && (
        <div className="modal fade" id="agentTicketModal" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content" style={{ borderRadius: '16px', overflow: 'hidden' }}>
              <div className="modal-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}>
                <h5 className="text-white">Ticket #{selectedTicket.id} - {selectedTicket.subject}</h5>
                <button className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body p-4">
                <div className="row g-3 mb-4">
                  <div className="col-md-3">
                    <div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}>
                      <small className="text-muted d-block mb-1">Status</small>
                      <select className="form-select form-select-sm mt-1" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                        <option value="open">Open</option>
                        <option value="in-progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                      <button className="btn btn-sm btn-primary mt-2 w-100" onClick={updateStatus}>Update</button>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}>
                      <small className="text-muted d-block mb-1">Customer</small>
                      <p className="mb-0 fw-semibold">{selectedTicket.customer_name}</p>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}>
                      <small className="text-muted d-block mb-1">Category</small>
                      <p className="mb-0 fw-semibold">{selectedTicket.category || 'Uncategorized'}</p>
                    </div>
                  </div>
                  <div className="col-md-3">
                    <div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}>
                      <small className="text-muted d-block mb-1">Created</small>
                      <p className="mb-0 fw-semibold">{new Date(selectedTicket.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 mb-4" style={{ background: '#f8f9fa', borderRadius: '12px' }}>
                  <strong>Description:</strong>
                  <p className="mb-0 mt-2">{selectedTicket.description}</p>
                </div>
                <div className="mb-4">
                  <strong>Conversation</strong>
                  <div className="mt-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {selectedTicket.updates?.map(u => (
                      <div key={u.id} className={`p-3 mb-3 rounded-3 ${u.user_role === 'agent' ? 'chat-message-agent' : 'chat-message-customer'}`}>
                        <div className="d-flex justify-content-between mb-2">
                          <small className="fw-bold">{u.user_name} ({u.user_role})</small>
                          <small className="text-muted">{new Date(u.created_at).toLocaleString()}</small>
                        </div>
                        <p className="mb-0">{u.message}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <div>
                  <textarea className="form-control mb-3" rows="3" style={{ border: '2px solid #e0e4ec', borderRadius: '12px', padding: '12px' }} placeholder="Type your reply..." value={replyMessage} onChange={e => setReplyMessage(e.target.value)}></textarea>
                  <button className="btn w-100 py-2" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '12px', color: 'white', fontWeight: 'bold' }} onClick={addReply} disabled={!replyMessage}>Send Reply</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Main Agent Dashboard
const AgentDashboard = ({ user, onLogout }) => {
  const location = useLocation();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [stats, setStats] = useState({ total: 0, open: 0, in_progress: 0, resolved: 0, closed: 0 });
  const [currentUser, setCurrentUser] = useState(user);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await getAssignedTickets();
        if (res.data.success) {
          const tickets = res.data.tickets;
          setStats({
            total: tickets.length,
            open: tickets.filter(t => t.status === 'open' || t.status === 'new' || t.status === 'assigned').length,
            in_progress: tickets.filter(t => t.status === 'in-progress' || t.status === 'in_progress').length,
            resolved: tickets.filter(t => t.status === 'resolved').length,
            closed: tickets.filter(t => t.status === 'closed').length,
          });
        }
      } catch (err) {
        console.error(err);
      }
    };
    loadStats();
  }, [refreshTrigger]);

  const handleUpdateProfile = async (formData) => {
    try {
      const res = await updateUserProfile(formData);
      if (res.data.success) {
        setCurrentUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      throw err;
    }
  };

  const renderContent = () => {
    const path = location.pathname;
    if (path === '/agent/tickets') return <AgentTicketList refreshTrigger={refreshTrigger} />;
    if (path === '/agent/profile') return <Profile user={currentUser} onUpdateProfile={handleUpdateProfile} />;
    return (
      <>
        <StatsCards stats={stats} />
        <div className="row g-4">
          <div className="col-md-5">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-header bg-white">
                <h6 className="mb-0"><i className="bi bi-pie-chart me-2"></i>My Tickets by Status</h6>
              </div>
              <div className="card-body">
                <StatusPieChart stats={stats} />
                <div className="mt-3 d-flex justify-content-between small">
                  <span>Open: <strong>{stats.open}</strong></span>
                  <span>In Progress: <strong>{stats.in_progress}</strong></span>
                  <span>Resolved: <strong>{stats.resolved}</strong></span>
                  <span>Closed: <strong>{stats.closed}</strong></span>
                </div>
              </div>
            </div>
          </div>
          <div className="col-md-7">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-body">
                <WeeklyBarChart />
              </div>
            </div>
          </div>
        </div>
      </>
    );
  };

  return <Layout user={currentUser} onLogout={onLogout}>{renderContent()}</Layout>;
};

export default AgentDashboard;