import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Layout from '../components/Layout';
import { createTicket, getMyTickets, getTicket, addTicketUpdate, getArticles, deleteTicket, getCategories, getAgents, updateUserProfile } from '../services/api';

// Knowledge Viewer Modal
const KnowledgeViewer = ({ article, onClose }) => {
  if (!article) return null;
  return (
    <div className="modal show d-block" style={{ background: 'rgba(0,0,0,0.5)', position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1060 }}>
      <div className="modal-dialog modal-lg modal-dialog-centered">
        <div className="modal-content" style={{ borderRadius: '16px', overflow: 'hidden' }}>
          <div className="modal-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none' }}>
            <h5 className="text-white">{article.title}</h5>
            <button type="button" className="btn-close btn-close-white" onClick={onClose}></button>
          </div>
          <div className="modal-body p-4" dangerouslySetInnerHTML={{ __html: article.content }}></div>
          <div className="modal-footer" style={{ borderTop: '1px solid #e9ecef' }}>
            <button className="btn btn-secondary" onClick={onClose}>Close</button>
          </div>
        </div>
      </div>
    </div>
  );
};

// Knowledge Base Component with Grouping
const KnowledgeBase = () => {
  const [articles, setArticles] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [expandedCategories, setExpandedCategories] = useState({});

  const loadArticles = async () => {
    setLoading(true);
    try {
      const res = await getArticles();
      if (res.data.success) setArticles(res.data.articles);
    }
    catch (err) {
      setArticles([
        { id: 1, title: 'How long does it take to build a website?', content: '<p>Basic websites: 2-3 weeks. E-commerce: 4-6 weeks. Custom web applications: 8-12 weeks.</p>', category: 'Website Creation' },
        { id: 2, title: 'What is included in the website package?', content: '<p>Domain registration, hosting, design, development, and basic SEO optimization.</p>', category: 'Website Creation' },
        { id: 3, title: 'How do I register a domain name?', content: '<p>.com domains are $14.99/year. We can help you register and manage your domain.</p>', category: 'Domain Registration' },
        { id: 4, title: 'Can I transfer my existing domain?', content: '<p>Yes, we can assist with domain transfer. The process takes 5-7 business days.</p>', category: 'Domain Registration' },
        { id: 5, title: 'How do I reset my password?', content: '<p>Click on "Forgot Password" on the login page and follow the instructions sent to your email.</p>', category: 'Account Issues' },
        { id: 6, title: 'How do I update my profile information?', content: '<p>Go to Profile section in your dashboard and click Edit Profile.</p>', category: 'Account Issues' },
      ]);
    }
    finally { setLoading(false); }
  };

  useEffect(() => { loadArticles(); }, []);

  // Group articles by category
  const groupedArticles = articles.reduce((groups, article) => {
    const category = article.category || 'General';
    if (!groups[category]) groups[category] = [];
    groups[category].push(article);
    return groups;
  }, {});

  const filteredGrouped = searchTerm ?
    Object.keys(groupedArticles).reduce((acc, category) => {
      const filtered = groupedArticles[category].filter(a =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (filtered.length) acc[category] = filtered;
      return acc;
    }, {}) : groupedArticles;

  const toggleCategory = (category) => {
    setExpandedCategories(prev => ({ ...prev, [category]: !prev[category] }));
  };

  return (
    <div className="card" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: 'none', overflow: 'hidden' }}>
      <div className="card-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', padding: '20px 24px' }}>
        <h4 className="text-white mb-0"><i className="bi bi-journal-bookmark-fill me-2"></i>Knowledge Base</h4>
        <p className="text-white-50 mb-0 mt-1">Find answers to common questions</p>
      </div>
      <div className="card-body p-4">
        <div className="input-group mb-4">
          <span className="input-group-text bg-white border-end-0" style={{ borderRadius: '12px 0 0 12px' }}>
            <i className="bi bi-search text-primary"></i>
          </span>
          <input type="text" className="form-control border-start-0" style={{ borderRadius: '0 12px 12px 0', border: '2px solid #e0e4ec', borderLeft: 'none', padding: '12px' }} placeholder="Search articles..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} />
        </div>

        {loading ? (
          <div className="text-center py-5"><div className="spinner-border text-primary"></div><p className="mt-2 text-muted">Loading articles...</p></div>
        ) : Object.keys(filteredGrouped).length === 0 ? (
          <div className="alert alert-info text-center">No articles found</div>
        ) : (
          <div className="row g-3">
            {Object.entries(filteredGrouped).map(([category, categoryArticles]) => (
              <div className="col-md-6" key={category}>
                <div className="card border-0 shadow-sm mb-3" style={{ borderRadius: '16px', overflow: 'hidden' }}>
                  <div
                    className="card-header bg-white d-flex justify-content-between align-items-center"
                    style={{ cursor: 'pointer', padding: '15px 20px', borderBottom: expandedCategories[category] ? 'none' : '1px solid #e0e4ec' }}
                    onClick={() => toggleCategory(category)}
                  >
                    <h6 className="mb-0 fw-bold">
                      <i className={`bi bi-folder-${expandedCategories[category] ? 'open' : ''} me-2 text-primary`}></i>
                      {category}
                    </h6>
                    <i className={`bi bi-chevron-${expandedCategories[category] ? 'up' : 'down'} text-muted`}></i>
                  </div>
                  {expandedCategories[category] && (
                    <div className="card-body p-0">
                      {categoryArticles.map(article => (
                        <div
                          key={article.id}
                          className="p-3 border-bottom hover-item"
                          style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                          onClick={() => setSelectedArticle(article)}
                        >
                          <div className="d-flex align-items-center">
                            <div className="bg-primary bg-opacity-10 rounded-circle p-2 me-3">
                              <i className="bi bi-file-text text-primary"></i>
                            </div>
                            <div className="flex-grow-1">
                              <h6 className="fw-bold mb-1">{article.title}</h6>
                              <p className="text-muted small mb-0">{article.content?.replace(/<[^>]*>/g, '').substring(0, 80)}...</p>
                            </div>
                            <i className="bi bi-arrow-right-circle text-primary"></i>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      {selectedArticle && <KnowledgeViewer article={selectedArticle} onClose={() => setSelectedArticle(null)} />}

      <style>{`
        .hover-item:hover {
          background-color: #f8f9ff;
          transform: translateX(5px);
        }
      `}</style>
    </div>
  );
};

// New Ticket Component - Improved width (70% instead of full, but not too small)
const NewTicket = ({ onTicketCreated }) => {
  const [formData, setFormData] = useState({ category: '', description: '' });
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await getCategories();
        if (res.data.success && res.data.categories) {
          setCategories(res.data.categories);
        } else {
          setCategories([{ id: 1, name: 'Technical Support' }, { id: 2, name: 'Billing' }, { id: 3, name: 'General' }]);
        }
      }
      catch (err) {
        console.error('Error loading categories:', err);
        setCategories([{ id: 1, name: 'Technical Support' }, { id: 2, name: 'Billing' }, { id: 3, name: 'General' }]);
      }
      finally { setLoadingCategories(false); }
    };
    fetchCategories();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.category || !formData.description) return alert('Please fill all fields');
    setLoading(true);
    try {
      const subject = formData.category + ' - ' + formData.description.substring(0, 50);
      const res = await createTicket({ category: formData.category, subject, description: formData.description });
      if (res.data.success) {
        alert('Ticket created successfully!');
        setFormData({ category: '', description: '' });
        onTicketCreated();
      }
      else alert(res.data.message || 'Ticket creation failed');
    } catch (err) {
      console.error('Create ticket error:', err);
      alert('Ticket creation failed');
    }
    finally { setLoading(false); }
  };

  return (
    <div className="mx-auto" style={{ maxWidth: '900px', width: '100%' }}>
      <div className="card" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: 'none', overflow: 'hidden' }}>
        <div className="card-header" style={{ background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', border: 'none', padding: '20px 24px' }}>
          <h5 className="text-white mb-0"><i className="bi bi-plus-circle me-2"></i>Create New Ticket</h5>
          <p className="text-white-50 mb-0 mt-1">Submit a new support request</p>
        </div>
        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label fw-semibold">Issue Category</label>
              {loadingCategories ?
                <div className="text-center py-2"><div className="spinner-border spinner-border-sm text-primary"></div> Loading categories...</div> :
                <select className="form-select" style={{ border: '2px solid #e0e4ec', borderRadius: '12px', padding: '12px' }} value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
                  <option value="">Select category</option>
                  {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              }
            </div>
            <div className="mb-3">
              <label className="form-label fw-semibold">Description</label>
              <textarea className="form-control" rows="5" style={{ border: '2px solid #e0e4ec', borderRadius: '12px', padding: '12px' }} placeholder="Describe your issue in detail..." value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} required></textarea>
            </div>
            <button type="submit" className="btn w-100 py-2" style={{ background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', border: 'none', borderRadius: '12px', color: 'white', fontWeight: 'bold' }} disabled={loading}>
              {loading ? 'Creating...' : 'Submit Ticket'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Profile Component - Enhanced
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
    }
    catch (err) { alert('Failed to update profile'); }
    finally { setLoading(false); }
  };

  const getInitials = (name) => { if (!name) return 'U'; return name.charAt(0).toUpperCase(); };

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
            <div className="col-12"><div className="p-3" style={{ background: '#f8f9fa', borderRadius: '12px' }}><small className="text-muted d-block mb-1">Role</small><p className="mb-0"><span className="badge" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>{user?.role || 'Customer'}</span></p></div></div>
          </div>
        )}
      </div>
    </div>
  );
};

// My Tickets Component - Fixed to show agent phone number
const MyTickets = ({ refreshTrigger }) => {
  const [tickets, setTickets] = useState([]);
  const [filteredTickets, setFilteredTickets] = useState([]);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [replyMessage, setReplyMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [agents, setAgents] = useState([]);

  const loadTickets = async () => {
    try {
      const res = await getMyTickets();
      if (res.data.success) {
        const sorted = res.data.tickets.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        setTickets(sorted);
        setFilteredTickets(sorted);
      }
      const agentsRes = await getAgents();
      if (agentsRes.data.success) setAgents(agentsRes.data.agents);
    } catch (err) { console.error('Error loading tickets:', err); }
  };

  useEffect(() => { loadTickets(); }, [refreshTrigger]);

  useEffect(() => {
    if (!searchQuery) setFilteredTickets(tickets);
    else {
      const filtered = tickets.filter(t =>
        t.subject?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        t.category?.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredTickets(filtered);
    }
  }, [searchQuery, tickets]);

  const getAgentNameAndPhone = (agentId) => {
    const agent = agents.find(a => a.id === agentId);
    if (agent) return { name: agent.name, phone: agent.phone || 'Not provided' };
    return { name: 'Not assigned', phone: 'N/A' };
  };

  const viewTicket = async (id) => {
    try {
      const res = await getTicket(id);
      if (res.data.success) {
        setSelectedTicket(res.data.ticket);
        const el = document.getElementById('ticketModal');
        if (el && window.bootstrap) new window.bootstrap.Modal(el).show();
      }
    } catch (err) { console.error(err); }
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
    } catch (err) { alert('Failed'); }
  };

  const handleDeleteTicket = async (id) => {
    if (window.confirm('Delete this ticket?')) {
      try { await deleteTicket(id); alert('Ticket deleted'); loadTickets(); }
      catch (err) { alert('Failed'); }
    }
  };

  const handleDeleteAllTickets = async () => {
    if (window.confirm('Delete ALL your tickets? This cannot be undone!')) {
      try {
        for (const ticket of tickets) await deleteTicket(ticket.id);
        alert('All tickets deleted');
        loadTickets();
      } catch (err) { alert('Failed'); }
    }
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

  const getStatusStyle = (status) => {
    if (status === 'open' || status === 'new') return { background: '#ffc107', color: '#000', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' };
    if (status === 'in-progress' || status === 'assigned') return { background: '#0d6efd', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' };
    if (status === 'resolved') return { background: '#198754', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' };
    if (status === 'closed') return { background: '#6c757d', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' };
    return { background: '#6c757d', color: '#fff', padding: '4px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' };
  };

  return (
    <>
      <div className="card" style={{ background: 'white', borderRadius: '20px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)', border: 'none', overflow: 'hidden' }}>
        <div className="card-header" style={{ background: 'linear-gradient(135deg, #f2994a 0%, #f2c94c 100%)', border: 'none', padding: '20px 24px' }}>
          <div className="d-flex justify-content-between align-items-center flex-wrap">
            <div><h5 className="text-white mb-0"><i className="bi bi-list-ul me-2"></i>My Tickets</h5><p className="text-white-50 mb-0 mt-1">Track your support requests</p></div>
            <div className="d-flex gap-2 mt-2 mt-sm-0">
              <input type="text" className="form-control" style={{ borderRadius: '12px', border: 'none', padding: '8px 16px', width: '200px' }} placeholder="Search tickets..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)} />
              {tickets.length > 0 && <button className="btn btn-sm btn-danger rounded-pill" onClick={handleDeleteAllTickets}><i className="bi bi-trash me-1"></i> Delete All</button>}
            </div>
          </div>
        </div>
        <div className="card-body p-0">
          <div className="table-responsive">
            <table className="table table-hover mb-0">
              <thead style={{ background: '#f8f9fa' }}>
                <tr>
                  <th className="p-3">ID</th><th className="p-3">Subject</th><th className="p-3">Category</th>
                  <th className="p-3">Assigned Agent</th><th className="p-3">Agent Phone</th><th className="p-3">Status</th>
                  <th className="p-3">Created</th><th className="p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTickets.length === 0 ? (
                  <tr><td colSpan="8" className="text-center py-5"><i className="bi bi-inbox display-4 text-muted"></i><p className="mt-2">No tickets found</p></td></tr>
                ) : (
                  filteredTickets.map(t => {
                    const agentInfo = getAgentNameAndPhone(t.assigned_agent_id);
                    return (
                      <tr key={t.id}>
                        <td className="p-3">#{t.id}</td>
                        <td className="p-3">{t.subject}</td>
                        <td className="p-3">{t.category || 'Uncategorized'}</td>
                        <td className="p-3">{agentInfo.name}</td>
                        <td className="p-3">{agentInfo.phone}</td>
                        <td className="p-3"><span style={getStatusStyle(t.status)}>{t.status}</span></td>
                        <td className="p-3">{new Date(t.created_at).toLocaleString()}</td>
                        <td className="p-3">
                          <button className="btn btn-sm btn-outline-primary rounded-pill me-1" onClick={() => viewTicket(t.id)}><i className="bi bi-eye"></i> View</button>
                          <button className="btn btn-sm btn-outline-danger rounded-pill" onClick={() => handleDeleteTicket(t.id)}><i className="bi bi-trash"></i></button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {selectedTicket && (
        <div className="modal fade" id="ticketModal" tabIndex="-1">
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
                      <p className="mb-0"><span style={getStatusStyle(selectedTicket.status)}>{selectedTicket.status}</span></p>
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
                      <small className="text-muted d-block mb-1">Assigned Agent</small>
                      <p className="mb-0 fw-semibold">{getAgentNameAndPhone(selectedTicket.assigned_agent_id).name}</p>
                      <small className="text-muted">Phone: {getAgentNameAndPhone(selectedTicket.assigned_agent_id).phone}</small>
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
                  <strong>Description:</strong><p className="mb-0 mt-2">{selectedTicket.description}</p>
                </div>
                <div className="mb-4">
                  <strong>Conversation</strong>
                  <div className="mt-3" style={{ maxHeight: '300px', overflowY: 'auto' }}>
                    {selectedTicket.updates && selectedTicket.updates.length > 0 ?
                      selectedTicket.updates.map((update, idx) => (
                        <div key={idx} className={`p-3 mb-3 rounded-3 ${update.user_role === 'customer' ? 'chat-message-customer' : 'chat-message-agent'}`}>
                          <div className="d-flex justify-content-between mb-2">
                            <small className="fw-bold">{update.user_name || (update.user_role === 'customer' ? 'You' : 'Support')}</small>
                            <small className="text-muted">{new Date(update.created_at).toLocaleString()}</small>
                          </div>
                          <p className="mb-0">{update.message}</p>
                        </div>
                      )) :
                      <p className="text-muted text-center py-3">No messages yet</p>
                    }
                  </div>
                </div>
                <div>
                  <textarea className="form-control mb-3" rows="3" style={{ border: '2px solid #e0e4ec', borderRadius: '12px', padding: '12px' }} placeholder="Type your reply here..." value={replyMessage} onChange={e => setReplyMessage(e.target.value)}></textarea>
                  <button className="btn w-100 py-2" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', border: 'none', borderRadius: '12px', color: 'white', fontWeight: 'bold' }} onClick={addReply} disabled={!replyMessage.trim()}>Send Reply</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

// Main Customer Dashboard
const CustomerDashboard = ({ user, onLogout }) => {
  const location = useLocation();
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [currentUser, setCurrentUser] = useState(user);
  const handleTicketCreated = () => setRefreshTrigger(prev => prev + 1);

  const handleUpdateProfile = async (formData) => {
    try {
      const res = await updateUserProfile(formData);
      if (res.data.success) {
        setCurrentUser(res.data.user);
        localStorage.setItem('user', JSON.stringify(res.data.user));
      }
    }
    catch (err) { throw err; }
  };

  const renderContent = () => {
    const path = location.pathname;
    if (path === '/customer/knowledge') return <KnowledgeBase />;
    if (path === '/customer/profile') return <Profile user={currentUser} onUpdateProfile={handleUpdateProfile} />;
    return (
      <div className="row g-4">
        <div className="col-12 d-flex justify-content-center">
          <NewTicket onTicketCreated={handleTicketCreated} />
        </div>
        <div className="col-12">
          <MyTickets refreshTrigger={refreshTrigger} />
        </div>
      </div>
    );
  };

  return <Layout user={currentUser} onLogout={onLogout}>{renderContent()}</Layout>;
};

export default CustomerDashboard;