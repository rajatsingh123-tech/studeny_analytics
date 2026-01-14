import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Sidebar.css';

const Sidebar = ({ menuItems, title }) => {
  const { user } = useAuth();
  const location = useLocation();

  const getMenuItems = () => {
    if (user?.role === 'admin') {
      return [
        { text: 'Dashboard', icon: 'fas fa-tachometer-alt', path: '/admin' },
        { text: 'Update Scores', icon: 'fas fa-edit', path: '/admin/update-scores' },
        { text: 'Update Attendance', icon: 'fas fa-user-check', path: '/admin/update-attendance' },
        { text: 'Generate Reports', icon: 'fas fa-file-export', path: '/admin/generate-reports' },
        { text: 'All Students', icon: 'fas fa-users', path: '/admin/students' },
        { text: 'System Settings', icon: 'fas fa-cog', path: '/admin/settings' },
      ];
    } else if (user?.role === 'student') {
      return [
        { text: 'Dashboard', icon: 'fas fa-tachometer-alt', path: '/student' },
        { text: 'My Scores', icon: 'fas fa-chart-line', path: '/student/scores' },
        { text: 'Attendance', icon: 'fas fa-calendar-check', path: '/student/attendance' },
        { text: 'Reports', icon: 'fas fa-file-alt', path: '/student/reports' },
        { text: 'Performance', icon: 'fas fa-chart-bar', path: '/student/performance' },
        { text: 'Profile', icon: 'fas fa-user', path: '/student/profile' },
      ];
    }
    return [];
  };

  const menuItemsToUse = menuItems || getMenuItems();

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h3 className="sidebar-title">
          <i className="fas fa-graduation-cap"></i>
          {title || (user?.role === 'admin' ? 'Admin Portal' : 'Student Portal')}
        </h3>
        <div className="user-info">
          <div className="user-avatar">
            {user?.avatar ? (
              <span className="avatar-text">{user.avatar}</span>
            ) : (
              <span className="avatar-text">
                {user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U'}
              </span>
            )}
          </div>
          <div className="user-details">
            <h4 className="user-name">{user?.name || 'User'}</h4>
            <p className="user-role">
              <span className={`role-badge ${user?.role}`}>
                {user?.role || 'User'}
              </span>
            </p>
            <p className="user-id">
              <i className="fas fa-id-card"></i>
              {user?.studentId || 'No ID'}
            </p>
          </div>
        </div>
      </div>

      <nav className="sidebar-menu">
        <ul className="menu-list">
          {menuItemsToUse.map((item, index) => (
            <li key={index} className="menu-item">
              <NavLink
                to={item.path}
                className={({ isActive }) => 
                  `menu-link ${isActive || location.pathname === item.path ? 'active' : ''}`
                }
              >
                <i className={item.icon}></i>
                <span className="menu-text">{item.text}</span>
                {item.badge && (
                  <span className="menu-badge">{item.badge}</span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="sidebar-footer">
        <div className="system-status">
          <div className="status-item">
            <div className="status-indicator online"></div>
            <span className="status-text">System Online</span>
          </div>
          <div className="status-item">
            <i className="fas fa-database"></i>
            <span className="status-text">Updated Just Now</span>
          </div>
        </div>
        <button className="help-button">
          <i className="fas fa-question-circle"></i>
          <span>Help & Support</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;