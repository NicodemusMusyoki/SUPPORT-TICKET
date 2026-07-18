import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import Layout from '../components/Layout';
import {
  getAllTickets, getTicket, updateTicketStatus, addTicketUpdate,
  getAllUsers, createUser, updateUserByAdmin, deleteUser,
  getAllAgents, assignTicket, getCategories, createCategory, deleteCategory,
  getWeeklyStats, deleteTicket, deleteAllTickets, updateTicketCategory
} from '../services/api';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title);

// Stats Cards Component for AdminDashboard - Decorated like Agent Dashboard
const StatsCards = ({ stats }) => {
  const cards = [
    { title: 'Total Tickets', value: stats.tickets, icon: 'bi-ticket', cardClass: 'stat-card-primary' },
    { title: 'Total Users', value: stats.users, icon: 'bi-people', cardClass: 'stat-card-info' },
    { title: 'Active Agents', value: stats.agents, icon: 'bi-headset', cardClass: 'stat-card-success' },
    { title: 'Avg Response Time', value: stats.avgResponseTime, icon: 'bi-clock-history', cardClass: 'stat-card-dark' },
  ];

  return (
    <div className="row g-4 mb-4">
      {cards.map((card, idx) => (
        <div className="col-md-3" key={idx}>
          <div className={`card ${card.cardClass}`} style={{ border: 'none', borderRadius: '20px', overflow: 'hidden', transition: 'all 0.3s ease', cursor: 'pointer' }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <div className="rounded-circle bg-white bg-opacity-20 d-flex align-items-center justify-content-center" style={{ width: '55px', height: '55px', transition: 'all 0.3s ease' }}>
                    <i className={`bi ${card.icon} fs-3 text-dark`}></i>
                  </div>
                  <div>
                    <h6 className="text-dark-50 mb-1" style={{ fontSize: '0.85rem', fontWeight: '500' }}>{card.title}</h6>
                  </div>
                </div>
                <div className="rounded-circle bg-white bg-opacity-20 d-flex align-items-center justify-content-center" style={{ width: '70px', height: '70px', transition: 'all 0.3s ease' }}>
                  <h3 className="mb-0 fw-bold text-dark" style={{ fontSize: '1.8rem' }}>{card.value}{card.suffix || ''}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
      <style>{`
        .stat-card-primary:hover,
        .stat-card-info:hover,
        .stat-card-success:hover,
        .stat-card-dark:hover {
          transform: translateY(-8px);
          box-shadow: 0 20px 30px -10px rgba(0,0,0,0.2) !important;
        }
        .stat-card-primary:hover .rounded-circle,
        .stat-card-info:hover .rounded-circle,
        .stat-card-success:hover .rounded-circle,
        .stat-card-dark:hover .rounded-circle {
          transform: scale(1.05);
        }
      `}</style>
    </div>
  );
};

// Chart Components
const StatusPieChart = ({ stats }) => {
  const data = {
    labels: ['Open', 'In Progress', 'Resolved', 'Closed'],
    datasets: [{
      data: [stats.open, stats.inProgress, stats.resolved, stats.closed],
      backgroundColor: ['#ffc107', '#0d6efd', '#198754', '#6c757d'],
      borderWidth: 0,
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
      console.error('Error loading weekly stats:', err);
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
      barPercentage: 0.7,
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

// Reports Component with styled cards
const Reports = () => {
  const [tickets, setTickets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [agents, setAgents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState('week');
  const [categoryData, setCategoryData] = useState({});
  const [agentData, setAgentData] = useState({});
  const [statusData, setStatusData] = useState({});
  const [trendData, setTrendData] = useState([]);

  const loadReports = async () => {
    setLoading(true);
    try {
      const ticketsRes = await getAllTickets();
      const categoriesRes = await getCategories();
      const agentsRes = await getAllAgents();

      const allTickets = ticketsRes.data.tickets || [];
      const allCategories = categoriesRes.data.categories || [];
      const allAgents = agentsRes.data.agents || [];

      setTickets(allTickets);
      setCategories(allCategories);
      setAgents(allAgents);

      let filteredTickets = [...allTickets];
      const now = new Date();

      if (dateRange === 'week') {
        const weekAgo = new Date(now.setDate(now.getDate() - 7));
        filteredTickets = allTickets.filter(t => new Date(t.created_at) >= weekAgo);
      } else if (dateRange === 'month') {
        const monthAgo = new Date(now.setMonth(now.getMonth() - 1));
        filteredTickets = allTickets.filter(t => new Date(t.created_at) >= monthAgo);
      }

      const catBreakdown = {};
      allCategories.forEach(cat => {
        catBreakdown[cat.name] = filteredTickets.filter(t => t.category === cat.name).length;
      });
      setCategoryData(catBreakdown);

      const agentBreakdown = {};
      allAgents.forEach(agent => {
        const agentTickets = filteredTickets.filter(t => t.assigned_agent_id === agent.id);
        agentBreakdown[agent.name] = {
          assigned: agentTickets.length,
          resolved: agentTickets.filter(t => t.status === 'resolved' || t.status === 'closed').length,
          pending: agentTickets.filter(t => t.status === 'open' || t.status === 'in-progress' || t.status === 'new').length,
          phone: agent.phone || 'Not provided'
        };
      });
      setAgentData(agentBreakdown);

      setStatusData({
        open: filteredTickets.filter(t => t.status === 'open' || t.status === 'new').length,
        inProgress: filteredTickets.filter(t => t.status === 'in-progress' || t.status === 'assigned').length,
        resolved: filteredTickets.filter(t => t.status === 'resolved').length,
        closed: filteredTickets.filter(t => t.status === 'closed').length
      });

      const weeklyTrend = [];
      for (let i = 5; i >= 0; i--) {
        const weekStart = new Date();
        weekStart.setDate(weekStart.getDate() - (i * 7));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        const weekTickets = allTickets.filter(t => {
          const created = new Date(t.created_at);
          return created >= weekStart && created <= weekEnd;
        });
        weeklyTrend.push({ week: `Week ${5 - i + 1}`, count: weekTickets.length });
      }
      setTrendData(weeklyTrend);

    } catch (err) {
      console.error('Error loading reports:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, [dateRange]);

  const categoryChartData = {
    labels: Object.keys(categoryData),
    datasets: [{
      label: 'Tickets by Category',
      data: Object.values(categoryData),
      backgroundColor: ['#667eea', '#764ba2', '#f2994a', '#11998e', '#eb3349', '#4facfe', '#2c3e50', '#f2c94c', '#0dcaf0', '#dc3545'],
      borderWidth: 0,
    }]
  };

  const trendChartData = {
    labels: trendData.map(d => d.week),
    datasets: [{
      label: 'Tickets Created',
      data: trendData.map(d => d.count),
      backgroundColor: '#667eea',
      borderRadius: 8,
    }]
  };

  if (loading) {
    return <div className="text-center py-5"><div className="spinner-border text-primary"></div> Loading reports...</div>;
  }

  return (
    <div className="container-fluid">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h4><i className="bi bi-graph-up me-2 text-primary"></i>Analytics & Reports</h4>
        <select className="form-select w-auto" value={dateRange} onChange={e => setDateRange(e.target.value)}>
          <option value="week">Last 7 Days</option>
          <option value="month">Last 30 Days</option>
          <option value="all">All Time</option>
        </select>
      </div>

      <div className="row g-4 mb-4">
        <div className="col-md-3">
          <div className="card border-0 shadow-sm report-stat-card" style={{ borderRadius: '20px', background: 'white', overflow: 'hidden', transition: 'all 0.3s ease' }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '55px', height: '55px', background: '#667eea15' }}>
                    <i className="bi bi-ticket fs-3" style={{ color: '#667eea' }}></i>
                  </div>
                  <div><h6 className="text-muted mb-1" style={{ fontSize: '0.9rem', fontWeight: '600' }}>Total Tickets</h6></div>
                </div>
                <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '70px', height: '70px', background: 'white', border: '3px solid #667eea20' }}>
                  <h3 className="mb-0 fw-bold" style={{ color: '#667eea', fontSize: '1.8rem' }}>{tickets.length}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm report-stat-card" style={{ borderRadius: '20px', background: 'white', overflow: 'hidden', transition: 'all 0.3s ease' }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '55px', height: '55px', background: '#11998e15' }}>
                    <i className="bi bi-check-circle fs-3" style={{ color: '#11998e' }}></i>
                  </div>
                  <div><h6 className="text-muted mb-1" style={{ fontSize: '0.9rem', fontWeight: '600' }}>Resolved Tickets</h6></div>
                </div>
                <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '70px', height: '70px', background: 'white', border: '3px solid #11998e20' }}>
                  <h3 className="mb-0 fw-bold" style={{ color: '#11998e', fontSize: '1.8rem' }}>{statusData.resolved + statusData.closed}</h3>
                </div>
              </div>
              <small className="text-muted mt-2 d-block">Rate: {tickets.length ? Math.round(((statusData.resolved + statusData.closed) / tickets.length) * 100) : 0}%</small>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm report-stat-card" style={{ borderRadius: '20px', background: 'white', overflow: 'hidden', transition: 'all 0.3s ease' }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '55px', height: '55px', background: '#f2994a15' }}>
                    <i className="bi bi-hourglass fs-3" style={{ color: '#f2994a' }}></i>
                  </div>
                  <div><h6 className="text-muted mb-1" style={{ fontSize: '0.9rem', fontWeight: '600' }}>Open Tickets</h6></div>
                </div>
                <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '70px', height: '70px', background: 'white', border: '3px solid #f2994a20' }}>
                  <h3 className="mb-0 fw-bold" style={{ color: '#f2994a', fontSize: '1.8rem' }}>{statusData.open + statusData.inProgress}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card border-0 shadow-sm report-stat-card" style={{ borderRadius: '20px', background: 'white', overflow: 'hidden', transition: 'all 0.3s ease' }}>
            <div className="card-body p-4">
              <div className="d-flex justify-content-between align-items-center">
                <div className="d-flex align-items-center gap-3">
                  <div className="rounded-circle d-flex align-items-center justify-content-center" style={{ width: '55px', height: '55px', background: '#764ba215' }}>
                    <i className="bi bi-tags fs-3" style={{ color: '#764ba2' }}></i>
                  </div>
                  <div><h6 className="text-muted mb-1" style={{ fontSize: '0.9rem', fontWeight: '600' }}>Categories Used</h6></div>
                </div>
                <div className="rounded-circle d-flex align-items-center justify-content-center shadow-sm" style={{ width: '70px', height: '70px', background: 'white', border: '3px solid #764ba220' }}>
                  <h3 className="mb-0 fw-bold" style={{ color: '#764ba2', fontSize: '1.8rem' }}>{Object.keys(categoryData).filter(k => categoryData[k] > 0).length}</h3>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .report-stat-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 25px -10px rgba(0,0,0,0.1) !important;
        }
      `}</style>

      <div className="row g-4">
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-header bg-white">
              <h6 className="mb-0"><i className="bi bi-pie-chart me-2"></i>Tickets by Category</h6>
            </div>
            <div className="card-body">
              {Object.keys(categoryData).length > 0 ? (
                <Pie data={categoryChartData} options={{ responsive: true }} />
              ) : (
                <p className="text-muted text-center">No data available</p>
              )}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-header bg-white">
              <h6 className="mb-0"><i className="bi bi-bar-chart-line me-2"></i>Weekly Trend (Last 6 Weeks)</h6>
            </div>
            <div className="card-body">
              {trendData.length > 0 ? (
                <Bar data={trendChartData} options={{ responsive: true }} />
              ) : (
                <p className="text-muted text-center">No data available</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mt-4">
        <div className="card-header bg-white">
          <h6 className="mb-0"><i className="bi bi-person-badge me-2"></i>Agent Performance</h6>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-dark">
                <tr><th>Agent Name</th><th>Phone</th><th>Assigned</th><th>Resolved</th><th>Pending</th><th>Resolution Rate</th></tr>
              </thead>
              <tbody>
                {Object.keys(agentData).length === 0 ? (
                  <tr><td colSpan="6" className="text-center py-4">No agent data available</td></tr>
                ) : (
                  Object.entries(agentData).map(([name, data]) => (
                    <tr key={name}>
                      <td><strong>{name}</strong></td>
                      <td>{data.phone}</td>
                      <td>{data.assigned}</td>
                      <td className="text-success">{data.resolved}</td>
                      <td className="text-warning">{data.pending}</td>
                      <td>
                        <div className="progress" style={{ height: '8px', width: '100px' }}>
                          <div className="progress-bar bg-success" style={{ width: `${data.assigned ? (data.resolved / data.assigned) * 100 : 0}%` }}></div>
                        </div>
                        <small>{data.assigned ? Math.round((data.resolved / data.assigned) * 100) : 0}%</small>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card shadow-sm mt-4">
        <div className="card-header bg-white">
          <h6 className="mb-0"><i className="bi bi-tags me-2"></i>Category Summary</h6>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-dark">
                <tr><th>Category</th><th>Ticket Count</th><th>Percentage</th></tr>
              </thead>
              <tbody>
                {Object.entries(categoryData).map(([name, count]) => (
                  <tr key={name}>
                    <td>{name}</td>
                    <td>{count}</td>
                    <td>
                      <div className="progress" style={{ height: '8px', width: '150px' }}>
                        <div className="progress-bar bg-primary" style={{ width: `${tickets.length ? (count / tickets.length) * 100 : 0}%` }}></div>
                      </div>
                      <small>{tickets.length ? Math.round((count / tickets.length) * 100) : 0}%</small>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

// Search Component
const SearchBar = ({ onSearch, placeholder }) => {
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    const value = e.target.value;
    setQuery(value);
    if (onSearch) onSearch(value);
  };

  return (
    <input
      type="text"
      className="search-bar"
      placeholder={placeholder || "Search..."}
      value={query}
      onChange={handleSearch}
    />
  );
};

// Recent Tickets Table Component
const RecentTickets = ({ tickets, onViewTicket, onDeleteTicket }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredTickets = tickets.filter(t =>
    t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.ticket_number?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStatusClass = (status) => {
    const classes = {
      'new': 'status-open',
      'open': 'status-open',
      'assigned': 'status-in_progress',
      'in-progress': 'status-in_progress',
      'resolved': 'status-resolved',
      'closed': 'status-closed'
    };
    return classes[status] || 'status-open';
  };

  return (
    <div className="card shadow-sm mt-4">
      <div className="card-header bg-white d-flex justify-content-between align-items-center flex-wrap">
        <h6 className="mb-0"><i className="bi bi-clock-history me-2"></i>Recent Tickets</h6>
        <div className="d-flex gap-2">
          <SearchBar onSearch={setSearchQuery} placeholder="Search tickets..." />
          <button className="btn btn-sm btn-outline-primary" onClick={() => setIsOpen(!isOpen)}>
            <i className={`bi ${isOpen ? 'bi-chevron-up' : 'bi-chevron-down'} me-1`}></i>
            {isOpen ? 'Hide' : 'Show'} Recent Tickets
          </button>
        </div>
      </div>
      {isOpen && (
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr><th>ID</th><th>Ticket</th><th>Subject</th><th>Customer</th><th>Status</th><th>Created</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredTickets.slice(0, 10).map(t => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td>{t.ticket_number}</td>
                    <td>{t.subject}</td>
                    <td>{t.customer_name || 'Unknown'}</td>
                    <td><span className={`ticket-status ${getStatusClass(t.status)}`}>{t.status}</span></td>
                    <td>{new Date(t.created_at).toLocaleString()}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => onViewTicket(t.id)}><i className="bi bi-eye"></i> View</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => onDeleteTicket(t.id)}><i className="bi bi-trash"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

// Admin Tickets Component
const AdminTickets = () => {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [agents, setAgents] = useState([]);
  const [selectedAgent, setSelectedAgent] = useState('');
  const [editingCategory, setEditingCategory] = useState(null);
  const [newCategory, setNewCategory] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = async () => {
    try {
      const ticketsRes = await getAllTickets();
      const agentsRes = await getAllAgents();
      if (ticketsRes.data.success) {
        const sortedTickets = ticketsRes.data.tickets.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setTickets(sortedTickets);
        setFilteredTickets(sortedTickets);
      }
      if (agentsRes.data.success) setAgents(agentsRes.data.agents);
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadData(); }, []);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredTickets(tickets);
    } else {
      const filtered = tickets.filter(t =>
        t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.customer_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.ticket_number?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredTickets(filtered);
    }
  }, [searchQuery, tickets]);

  const viewTicket = async (id) => {
    try {
      const res = await getTicket(id);
      if (res.data.success) {
        setSelectedTicket(res.data.ticket);
        setNewStatus(res.data.ticket.status);
        setSelectedAgent(res.data.ticket.assigned_agent_id || '');
        setNewCategory(res.data.ticket.category || '');
        const el = document.getElementById('adminTicketModal');
        if (el && window.bootstrap) new window.bootstrap.Modal(el).show();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteTicket = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await deleteTicket(id);
        alert('Ticket deleted successfully');
        loadData();
      } catch (err) { alert('Failed to delete ticket'); }
    }
  };

  const handleDeleteAllTickets = async () => {
    if (window.confirm('Are you sure you want to delete ALL tickets? This action cannot be undone!')) {
      try {
        await deleteAllTickets();
        alert('All tickets deleted successfully');
        loadData();
      } catch (err) { alert('Failed to delete tickets'); }
    }
  };

  const handleUpdateCategory = async () => {
    if (!selectedTicket || !newCategory) return;
    try {
      await updateTicketCategory(selectedTicket.id, newCategory);
      alert('Category updated successfully');
      setEditingCategory(null);
      loadData();
      const updated = await getTicket(selectedTicket.id);
      if (updated.data.success) setSelectedTicket(updated.data.ticket);
    } catch (err) { alert('Failed to update category'); }
  };

  const assignAgentToTicket = async () => {
    if (!selectedAgent) return alert('Select an agent');
    try {
      await assignTicket(selectedTicket.id, selectedAgent);
      alert('Agent assigned');
      loadData();
    } catch (err) { alert('Failed to assign agent'); }
  };

  const updateStatus = async () => {
    try {
      await updateTicketStatus(selectedTicket.id, newStatus);
      alert('Status updated');
      loadData();
    } catch (err) { alert('Failed to update status'); }
  };

  const addReply = async () => {
    if (!replyMessage) return;
    try {
      await addTicketUpdate(selectedTicket.id, replyMessage);
      alert('Reply sent');
      setReplyMessage('');
      loadData();
    } catch (err) { alert('Failed to send reply'); }
  };

  const getStatusClass = (status) => {
    const classes = {
      'new': 'status-open',
      'open': 'status-open',
      'assigned': 'status-in_progress',
      'in-progress': 'status-in_progress',
      'resolved': 'status-resolved',
      'closed': 'status-closed'
    };
    return classes[status] || 'status-open';
  };

  return (
    <>
      <div className="card shadow-sm">
        <div className="card-header bg-white d-flex justify-content-between align-items-center flex-wrap">
          <h5><i className="bi bi-ticket-perforated me-2"></i>All Tickets</h5>
          <div className="d-flex gap-2">
            <SearchBar onSearch={setSearchQuery} placeholder="Search tickets..." />
            <button className="btn btn-sm btn-danger" onClick={handleDeleteAllTickets}>
              <i className="bi bi-trash me-1"></i> Delete All
            </button>
          </div>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead className="table-light">
                <tr><th>ID</th><th>Ticket</th><th>Subject</th><th>Customer</th><th>Agent</th><th>Status</th><th>Created</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {filteredTickets.map(t => (
                  <tr key={t.id}>
                    <td>{t.id}</td>
                    <td>{t.ticket_number}</td>
                    <td>{t.subject}</td>
                    <td>{t.customer_name || 'Unknown'}</td>
                    <td>{t.agent_name || (t.assigned_agent_id ? `Agent #${t.assigned_agent_id}` : 'Unassigned')}</td>
                    <td><span className={`ticket-status ${getStatusClass(t.status)}`}>{t.status}</span></td>
                    <td>{new Date(t.created_at).toLocaleString()}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-primary me-1" onClick={() => viewTicket(t.id)}><i className="bi bi-eye"></i> View</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => handleDeleteTicket(t.id)}><i className="bi bi-trash"></i></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedTicket && (
        <div className="modal fade" id="adminTicketModal" tabIndex="-1">
          <div className="modal-dialog modal-lg">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5>Ticket #{selectedTicket.id}</h5>
                <button className="btn-close btn-close-white" data-bs-dismiss="modal"></button>
              </div>
              <div className="modal-body">
                <div className="row mb-3">
                  <div className="col-md-3">
                    <label>Status</label>
                    <select className="form-select" value={newStatus} onChange={e => setNewStatus(e.target.value)}>
                      <option value="new">New</option><option value="assigned">Assigned</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option><option value="closed">Closed</option>
                    </select>
                    <button className="btn btn-sm btn-primary mt-2 w-100" onClick={updateStatus}>Update</button>
                  </div>
                  <div className="col-md-3">
                    <label>Assign Agent</label>
                    <select className="form-select" value={selectedAgent} onChange={e => setSelectedAgent(e.target.value)}>
                      <option value="">Unassigned</option>
                      {agents.map(a => <option key={a.id} value={a.id}>{a.name} {a.phone ? `(${a.phone})` : ''}</option>)}
                    </select>
                    <button className="btn btn-sm btn-primary mt-2 w-100" onClick={assignAgentToTicket}>Assign</button>
                  </div>
                  <div className="col-md-3">
                    <label>Category</label>
                    {editingCategory === selectedTicket.id ? (
                      <>
                        <input type="text" className="form-control" value={newCategory} onChange={e => setNewCategory(e.target.value)} />
                        <button className="btn btn-sm btn-success mt-2 w-100" onClick={handleUpdateCategory}>Save</button>
                      </>
                    ) : (
                      <>
                        <p className="mt-2">{selectedTicket.category}</p>
                        <button className="btn btn-sm btn-outline-secondary" onClick={() => setEditingCategory(selectedTicket.id)}>Edit Category</button>
                      </>
                    )}
                  </div>
                  <div className="col-md-3"><p><strong>Customer:</strong> {selectedTicket.customer_name}</p></div>
                </div>
                <div className="bg-light p-3 rounded mb-3"><strong>Description:</strong><p>{selectedTicket.description}</p></div>
                <div className="mb-3"><strong>Conversation</strong><div style={{ maxHeight: '300px', overflowY: 'auto' }}>
                  {selectedTicket.updates?.map(u => (
                    <div key={u.id} className="p-2 mb-2 rounded bg-light border">
                      <small><strong>{u.user_name}</strong> • {new Date(u.created_at).toLocaleString()}</small>
                      <p className="mb-0 mt-1">{u.message}</p>
                    </div>
                  ))}
                </div></div>
                <textarea className="form-control mb-2" rows="3" placeholder="Reply..." value={replyMessage} onChange={e => setReplyMessage(e.target.value)}></textarea>
                <button className="btn btn-primary w-100" onClick={addReply}>Send Reply</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Admin Users Component
const AdminUsers = () => {
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', role: 'customer', company: '', phone: '' });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadUsers = async () => {
    try {
      const res = await getAllUsers();
      if (res.data.success) {
        const sortedUsers = res.data.users.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setUsers(sortedUsers);
        setFilteredUsers(sortedUsers);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadUsers(); }, []);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredUsers(users);
    } else {
      const filtered = users.filter(u =>
        u.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredUsers(filtered);
    }
  }, [searchQuery, users]);

  const getRoleClass = (role) => {
    const classes = {
      'admin': 'role-badge role-admin',
      'agent': 'role-badge role-agent',
      'customer': 'role-badge role-customer'
    };
    return classes[role] || 'role-badge role-customer';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return alert('Name and email required');
    if (!editingUser && !formData.password) return alert('Password required');
    setLoading(true);
    try {
      if (editingUser) {
        await updateUserByAdmin(editingUser.id, { name: formData.name, email: formData.email, role: formData.role, company: formData.company, phone: formData.phone });
        alert('User updated successfully');
      } else {
        await createUser(formData);
        alert('User created successfully');
      }
      setShowModal(false);
      setFormData({ name: '', email: '', password: '', role: 'customer', company: '', phone: '' });
      setEditingUser(null);
      loadUsers();
    } catch (err) { alert('Operation failed'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Delete user?')) {
      await deleteUser(id);
      loadUsers();
    }
  };

  const openModal = (user = null) => {
    if (user) {
      setEditingUser(user);
      setFormData({ name: user.name, email: user.email, password: '', role: user.role, company: user.company || '', phone: user.phone || '' });
    } else {
      setEditingUser(null);
      setFormData({ name: '', email: '', password: '', role: 'customer', company: '', phone: '' });
    }
    setShowModal(true);
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header bg-white d-flex justify-content-between align-items-center flex-wrap">
        <h5><i className="bi bi-people me-2"></i>Users</h5>
        <div className="d-flex gap-2">
          <SearchBar onSearch={setSearchQuery} placeholder="Search users..." />
          <button className="btn btn-primary btn-sm" onClick={() => openModal()}>+ Add User</button>
        </div>
      </div>
      <div className="card-body p-0">
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filteredUsers.map(u => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.phone || '-'}</td>
                  <td><span className={getRoleClass(u.role)}>{u.role}</span></td>
                  <td>
                    <button className="btn btn-sm btn-outline-warning me-1" onClick={() => openModal(u)}><i className="bi bi-pencil"></i> Edit</button>
                    <button className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(u.id)}><i className="bi bi-trash"></i></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showModal && (
        <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1050 }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header bg-primary text-white">
                <h5>{editingUser ? 'Edit User' : 'Add User'}</h5>
                <button className="btn-close btn-close-white" onClick={() => setShowModal(false)}></button>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="modal-body">
                  <input className="form-control mb-2" placeholder="Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
                  <input className="form-control mb-2" placeholder="Email" value={formData.email} onChange={e => setFormData({ ...formData, email: e.target.value })} required />
                  <input className="form-control mb-2" placeholder="Password" value={formData.password} onChange={e => setFormData({ ...formData, password: e.target.value })} required={!editingUser} />
                  <input className="form-control mb-2" placeholder="Company" value={formData.company} onChange={e => setFormData({ ...formData, company: e.target.value })} />
                  <input className="form-control mb-2" placeholder="Phone" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} />
                  <select className="form-select" value={formData.role} onChange={e => setFormData({ ...formData, role: e.target.value })}>
                    <option value="customer">Customer</option><option value="agent">Agent</option><option value="admin">Admin</option>
                  </select>
                </div>
                <div className="modal-footer">
                  <button type="submit" className="btn btn-primary" disabled={loading}>{loading ? 'Saving...' : 'Save'}</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Admin Agents Component
const AdminAgents = () => {
  const [agents, setAgents] = useState([]);
  const [filteredAgents, setFilteredAgents] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    getAllAgents().then(res => {
      if (res.data.success) {
        const sorted = res.data.agents.sort((a, b) => b.id - a.id);
        setAgents(sorted);
        setFilteredAgents(sorted);
      }
    }).catch(console.error);
  }, []);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredAgents(agents);
    } else {
      const filtered = agents.filter(a =>
        a.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.phone?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredAgents(filtered);
    }
  }, [searchQuery, agents]);

  return (
    <div className="card shadow-sm">
      <div className="card-header bg-white d-flex justify-content-between align-items-center">
        <h5><i className="bi bi-headset me-2"></i>Support Agents</h5>
        <SearchBar onSearch={setSearchQuery} placeholder="Search agents..." />
      </div>
      <div className="card-body p-0">
        <table className="table table-hover mb-0">
          <thead className="table-light">
            <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Department</th></tr>
          </thead>
          <tbody>
            {filteredAgents.map(a => (
              <tr key={a.id}>
                <td>{a.id}</td>
                <td>{a.name}</td>
                <td>{a.email}</td>
                <td>{a.phone || 'Not provided'}</td>
                <td>{a.department || 'Support'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Admin Categories Component
const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [filteredCategories, setFilteredCategories] = useState([]);
  const [newCat, setNewCat] = useState('');
  const [newPriority, setNewPriority] = useState('medium');
  const [newDescription, setNewDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const loadCategories = async () => {
    try {
      const res = await getCategories();
      if (res.data.success) {
        const sorted = res.data.categories.sort((a, b) => b.id - a.id);
        setCategories(sorted);
        setFilteredCategories(sorted);
      }
    } catch (err) { console.error(err); }
  };

  useEffect(() => { loadCategories(); }, []);

  useEffect(() => {
    if (!searchQuery) {
      setFilteredCategories(categories);
    } else {
      const filtered = categories.filter(c =>
        c.name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredCategories(filtered);
    }
  }, [searchQuery, categories]);

  const addCategory = async () => {
    if (!newCat.trim()) return alert('Please enter a category name');
    setLoading(true);
    try {
      await createCategory({ name: newCat.trim(), priority: newPriority, description: newDescription.trim() || 'Category for ticket classification' });
      setNewCat(''); setNewPriority('medium'); setNewDescription('');
      loadCategories();
      alert('Category added successfully');
    } catch (err) { alert('Failed to add category'); }
    finally { setLoading(false); }
  };

  const deleteCat = async (id) => {
    if (window.confirm('Delete this category?')) {
      try { await deleteCategory(id); loadCategories(); alert('Category deleted'); }
      catch (err) { alert('Failed to delete category'); }
    }
  };

  const getPriorityClass = (priority) => {
    const classes = {
      'urgent': 'priority-urgent',
      'high': 'priority-high',
      'medium': 'priority-medium',
      'low': 'priority-low'
    };
    return classes[priority] || 'priority-medium';
  };

  return (
    <div className="card shadow-sm">
      <div className="card-header bg-white d-flex justify-content-between align-items-center flex-wrap">
        <h5><i className="bi bi-tags me-2"></i>Categories</h5>
        <SearchBar onSearch={setSearchQuery} placeholder="Search categories..." />
      </div>
      <div className="card-body">
        <div className="row g-2 mb-3">
          <div className="col-md-5">
            <input className="form-control" placeholder="Category name" value={newCat} onChange={e => setNewCat(e.target.value)} />
          </div>
          <div className="col-md-3">
            <select className="form-select" value={newPriority} onChange={e => setNewPriority(e.target.value)}>
              <option value="urgent">Urgent</option><option value="high">High</option>
              <option value="medium">Medium</option><option value="low">Low</option>
            </select>
          </div>
          <div className="col-md-3">
            <input className="form-control" placeholder="Description (optional)" value={newDescription} onChange={e => setNewDescription(e.target.value)} />
          </div>
          <div className="col-md-1">
            <button className="btn btn-primary w-100" onClick={addCategory} disabled={loading}>
              {loading ? '...' : 'Add'}
            </button>
          </div>
        </div>
        <div className="table-responsive">
          <table className="table table-hover mb-0">
            <thead className="table-light">
              <tr><th>ID</th><th>Name</th><th>Priority</th><th>Description</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filteredCategories.length === 0 ? (
                <tr><td colSpan="5" className="text-center py-4">No categories found</td></tr>
              ) : (
                filteredCategories.map(c => (
                  <tr key={c.id}>
                    <td>{c.id}</td>
                    <td>{c.name}</td>
                    <td><span className={`priority-badge ${getPriorityClass(c.priority)}`}>{c.priority}</span></td>
                    <td>{c.description || '-'}</td>
                    <td>
                      <button className="btn btn-sm btn-outline-danger" onClick={() => deleteCat(c.id)}>
                        <i className="bi bi-trash"></i> Delete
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
  );
};

// Main Admin Dashboard
const AdminDashboard = ({ user, onLogout }) => {
  const location = useLocation();
  const [stats, setStats] = useState({
    tickets: 0, users: 0, agents: 0, avgResponseTime: 0,
    open: 0, inProgress: 0, resolved: 0, closed: 0
  });
  const [recentTickets, setRecentTickets] = useState([]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const ticketsRes = await getAllTickets();
        const usersRes = await getAllUsers();
        const agentsRes = await getAllAgents();
        const tickets = ticketsRes.data.tickets || [];

        const avgResponseTime = 2.4;

        setStats({
          tickets: tickets.length,
          users: usersRes.data.users?.length || 0,
          agents: agentsRes.data.agents?.length || 0,
          avgResponseTime: avgResponseTime,
          open: tickets.filter(t => t.status === 'new' || t.status === 'open').length,
          inProgress: tickets.filter(t => t.status === 'in-progress' || t.status === 'assigned').length,
          resolved: tickets.filter(t => t.status === 'resolved').length,
          closed: tickets.filter(t => t.status === 'closed').length,
        });

        const sortedTickets = [...tickets].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setRecentTickets(sortedTickets);
      } catch (err) { console.error(err); }
    };
    loadStats();
  }, []);

  const viewTicket = async (id) => {
    try {
      const res = await getTicket(id);
      if (res.data.success) {
        const el = document.getElementById('adminTicketModal');
        if (el && window.bootstrap) new window.bootstrap.Modal(el).show();
      }
    } catch (err) { console.error(err); }
  };

  const handleDeleteTicket = async (id) => {
    if (window.confirm('Are you sure you want to delete this ticket?')) {
      try {
        await deleteTicket(id);
        alert('Ticket deleted successfully');
        const ticketsRes = await getAllTickets();
        const tickets = ticketsRes.data.tickets || [];
        const sortedTickets = [...tickets].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setRecentTickets(sortedTickets);
        setStats(prev => ({ ...prev, tickets: tickets.length }));
      } catch (err) { alert('Failed to delete ticket'); }
    }
  };

  const renderContent = () => {
    const path = location.pathname;
    if (path === '/admin/tickets') return <AdminTickets />;
    if (path === '/admin/users') return <AdminUsers />;
    if (path === '/admin/agents') return <AdminAgents />;
    if (path === '/admin/categories') return <AdminCategories />;
    if (path === '/admin/reports') return <Reports />;
    return (
      <>
        <StatsCards stats={stats} />
        <div className="row g-4">
          <div className="col-md-5">
            <div className="card border-0 shadow-sm h-100">
              <div className="card-header bg-white">
                <h6 className="mb-0"><i className="bi bi-pie-chart me-2"></i>Tickets by Status</h6>
              </div>
              <div className="card-body">
                <StatusPieChart stats={stats} />
                <div className="mt-3">
                  <div className="d-flex justify-content-between small mb-1">
                    <span>Open: <strong>{stats.open}</strong></span>
                    <span>In Progress: <strong>{stats.inProgress}</strong></span>
                    <span>Resolved: <strong>{stats.resolved}</strong></span>
                    <span>Closed: <strong>{stats.closed}</strong></span>
                  </div>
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
        <RecentTickets tickets={recentTickets} onViewTicket={viewTicket} onDeleteTicket={handleDeleteTicket} />
      </>
    );
  };

  return <Layout user={user} onLogout={onLogout}>{renderContent()}</Layout>;
};

export default AdminDashboard;