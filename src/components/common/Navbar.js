import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isAdmin, isStudent } = useAuth();
  const { notifications, clearNotifications } = useSocket();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isNotificationOpen, setIsNotificationOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleNotificationClick = () => {
    setIsNotificationOpen(!isNotificationOpen);
    setIsProfileOpen(false);
  };

  const handleProfileClick = () => {
    setIsProfileOpen(!isProfileOpen);
    setIsNotificationOpen(false);
  };

  const handleMenuToggle = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.notification-dropdown')) {
        setIsNotificationOpen(false);
      }
      if (!event.target.closest('.profile-dropdown')) {
        setIsProfileOpen(false);
      }
      if (!event.target.closest('.navbar-menu')) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => {
      document.removeEventListener('click', handleClickOutside);
    };
  }, []);

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
    setIsNotificationOpen(false);
    setIsProfileOpen(false);
  }, [location.pathname]);

  const getInitials = () => {
    if (!user?.name) return 'U';
    return user.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getRoleBadge = () => {
    if (isAdmin) {
      return { text: 'Admin', color: '#f44336', bgColor: '#ffebee' };
    } else if (isStudent) {
      return { text: 'Student', color: '#4caf50', bgColor: '#e8f5e9' };
    }
    return { text: 'User', color: '#666', bgColor: '#f5f5f5' };
  };

  const roleBadge = getRoleBadge();

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo and Brand */}
        <div className="navbar-brand">
          <button className="menu-toggle" onClick={handleMenuToggle}>
            <i className="fas fa-bars"></i>
          </button>
          <Link to={isAdmin ? "/admin" : "/student"} className="brand-link">
            <i className="fas fa-graduation-cap brand-icon"></i>
            <span className="brand-text">
              Student <span className="brand-highlight">Analytics</span>
            </span>
          </Link>
          <span className="role-badge" style={{
            backgroundColor: roleBadge.bgColor,
            color: roleBadge.color
          }}>
            {roleBadge.text}
          </span>
        </div>

        {/* Desktop Navigation */}
        <div className={`navbar-menu ${isMenuOpen ? 'active' : ''}`}>
          <div className="nav-links">
            <Link to={isAdmin ? "/admin" : "/student"} className="nav-link">
              <i className="fas fa-home"></i>
              <span>Dashboard</span>
            </Link>
            
            {isStudent && (
              <>
                <Link to="/student/scores" className="nav-link">
                  <i className="fas fa-chart-line"></i>
                  <span>Scores</span>
                </Link>
                <Link to="/student/attendance" className="nav-link">
                  <i className="fas fa-calendar-check"></i>
                  <span>Attendance</span>
                </Link>
                <Link to="/student/reports" className="nav-link">
                  <i className="fas fa-file-alt"></i>
                  <span>Reports</span>
                </Link>
              </>
            )}
            
            {isAdmin && (
              <>
                <Link to="/admin/update-scores" className="nav-link">
                  <i className="fas fa-edit"></i>
                  <span>Update Scores</span>
                </Link>
                <Link to="/admin/update-attendance" className="nav-link">
                  <i className="fas fa-user-check"></i>
                  <span>Update Attendance</span>
                </Link>
                <Link to="/admin/generate-reports" className="nav-link">
                  <i className="fas fa-file-export"></i>
                  <span>Generate Reports</span>
                </Link>
                <Link to="/admin/students" className="nav-link">
                  <i className="fas fa-users"></i>
                  <span>All Students</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Right Side Actions */}
        <div className="navbar-actions">
          {/* Notification Bell */}
          <div className="notification-dropdown">
            <button 
              className="notification-btn"
              onClick={handleNotificationClick}
              aria-label="Notifications"
            >
              <i className="fas fa-bell"></i>
              {notifications.length > 0 && (
                <span className="notification-badge">
                  {notifications.length > 9 ? '9+' : notifications.length}
                </span>
              )}
            </button>
            
            {isNotificationOpen && (
              <div className="dropdown-content notification-content">
                <div className="dropdown-header">
                  <h4>Notifications</h4>
                  {notifications.length > 0 && (
                    <button 
                      className="clear-btn"
                      onClick={clearNotifications}
                    >
                      Clear All
                    </button>
                  )}
                </div>
                
                <div className="notification-list">
                  {notifications.length > 0 ? (
                    notifications.slice(0, 5).map((notification, index) => (
                      <div key={index} className="notification-item">
                        <div className="notification-icon">
                          <i className={`fas fa-${
                            notification.type === 'score_update' ? 'chart-line' :
                            notification.type === 'attendance_update' ? 'calendar-check' : 'info-circle'
                          }`}></i>
                        </div>
                        <div className="notification-details">
                          <p className="notification-title">{notification.title || 'Notification'}</p>
                          <p className="notification-message">{notification.message}</p>
                          <span className="notification-time">
                            {notification.timestamp ? new Date(notification.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Just now'}
                          </span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="empty-notifications">
                      <i className="fas fa-bell-slash"></i>
                      <p>No new notifications</p>
                    </div>
                  )}
                </div>
                
                {notifications.length > 5 && (
                  <div className="dropdown-footer">
                    <Link to={isAdmin ? "/admin/notifications" : "/student/notifications"}>
                      View all notifications
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Profile Dropdown */}
          <div className="profile-dropdown">
            <button 
              className="profile-btn"
              onClick={handleProfileClick}
              aria-label="Profile"
            >
              <div className="avatar">
                {user?.avatar ? (
                  <span className="avatar-text">{user.avatar}</span>
                ) : (
                  <span className="avatar-text">{getInitials()}</span>
                )}
              </div>
              <div className="profile-info">
                <span className="profile-name">{user?.name || 'User'}</span>
                <span className="profile-role">{user?.role || 'User'}</span>
              </div>
              <i className={`fas fa-chevron-${isProfileOpen ? 'up' : 'down'}`}></i>
            </button>
            
            {isProfileOpen && (
              <div className="dropdown-content profile-content">
                <div className="profile-header">
                  <div className="profile-avatar-large">
                    <span className="avatar-text-large">{getInitials()}</span>
                  </div>
                  <div className="profile-details">
                    <h4>{user?.name || 'User'}</h4>
                    <p className="profile-email">{user?.email || 'No email'}</p>
                    <p className="profile-id">
                      <i className="fas fa-id-card"></i>
                      {user?.studentId || 'No ID'}
                    </p>
                  </div>
                </div>
                
                <div className="dropdown-menu">
                  <Link to="/profile" className="dropdown-item">
                    <i className="fas fa-user"></i>
                    <span>My Profile</span>
                  </Link>
                  <Link to="/settings" className="dropdown-item">
                    <i className="fas fa-cog"></i>
                    <span>Settings</span>
                  </Link>
                  <Link to="/help" className="dropdown-item">
                    <i className="fas fa-question-circle"></i>
                    <span>Help & Support</span>
                  </Link>
                  <div className="dropdown-divider"></div>
                  <button onClick={handleLogout} className="dropdown-item logout-item">
                    <i className="fas fa-sign-out-alt"></i>
                    <span>Logout</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;