import React, { useState, useEffect } from 'react';
import { getNotifications, markNotificationRead } from '../services/api';

const NotificationBell = ({ userId, role, onNotificationClick }) => {
  const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);

  const fetchNotifications = async () => {
    try {
      const res = await getNotifications();
      if (res.data.success) {
        setNotifications(res.data.notifications);
      }
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [userId, role]);

  const unreadCount = notifications.filter(n => !n.is_read).length;

  const markAsRead = async (id) => {
    try {
      await markNotificationRead(id);
      fetchNotifications();
    } catch (error) { console.error(error); }
  };

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'ticket': return 'bi-ticket-perforated';
      case 'response': return 'bi-chat-dots';
      default: return 'bi-bell';
    }
  };

  return (
    <div className="dropdown d-inline-block">
      <button className="btn btn-link position-relative text-dark text-decoration-none" onClick={() => setShowDropdown(!showDropdown)} style={{ fontSize: '1.3rem' }}>
        <i className="bi bi-bell"></i>
        {unreadCount > 0 && <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{unreadCount}</span>}
      </button>

      {showDropdown && (
        <div className="dropdown-menu dropdown-menu-end show p-0" style={{ width: '350px', maxHeight: '450px', overflowY: 'auto' }}>
          <div className="p-2 bg-light border-bottom"><strong><i className="bi bi-bell me-2"></i> Notifications</strong>{unreadCount > 0 && <span className="badge bg-primary ms-2">{unreadCount} new</span>}</div>
          {notifications.length === 0 ? (
            <div className="p-3 text-center text-muted"><i className="bi bi-inbox" style={{ fontSize: '2rem' }}></i><p className="mt-2 mb-0">No notifications</p></div>
          ) : (
            notifications.map(notif => (
              <div key={notif.id} className={`dropdown-item border-bottom p-3 ${!notif.is_read ? 'bg-light' : ''}`} style={{ cursor: 'pointer', whiteSpace: 'normal' }}
                onClick={() => { markAsRead(notif.id); onNotificationClick(notif); setShowDropdown(false); }}>
                <div className="d-flex"><div className="flex-shrink-0 me-3"><i className={`bi ${getNotificationIcon(notif.type)} text-primary`} style={{ fontSize: '1.3rem' }}></i></div>
                  <div className="flex-grow-1"><div className="fw-bold">{notif.title}</div><div className="small text-muted">{notif.message}</div><div className="small text-muted mt-1"><i className="bi bi-clock me-1"></i>{new Date(notif.created_at).toLocaleString()}</div></div>
                  {!notif.is_read && <div className="ms-2"><span className="badge bg-primary rounded-pill">New</span></div>}</div>
              </div>
            ))
          )}
          <div className="p-2 bg-light border-top text-center"><small className="text-muted">Real-time notifications</small></div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;