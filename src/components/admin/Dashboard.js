// components/admin/Dashboard.js - Simplified version
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import LoadingSpinner, { ContentLoader } from '../common/LoadingSpinner';
import './Dashboard.css';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  
  console.log('Dashboard - User:', user); // Debug log
  
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalScores: 0,
    totalAttendance: 0,
    totalReports: 0
  });
  
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    console.log('Fetching dashboard data'); // Debug log
    try {
      setLoading(true);
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock data
      setStats({
        totalStudents: 1250,
        totalScores: 8500,
        totalAttendance: 9875,
        totalReports: 320
      });
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    console.log('Logout clicked'); // Debug log
    logout();
    navigate('/login');
  };

  if (loading) {
    return (
      <div className="admin-dashboard">
        <div className="dashboard-content">
          <ContentLoader height={400} />
        </div>
      </div>
    );
  }

  return (
    <div className="admin-dashboard">
      {/* Simple Navbar */}
      <div className="dashboard-navbar">
        <div className="navbar-brand">
          <h2>Admin Dashboard</h2>
        </div>
        <div className="navbar-actions">
          <span className="user-info">
            Welcome, {user?.name || 'Admin'}!
          </span>
          <button onClick={handleLogout} className="logout-button">
            <i className="fas fa-sign-out-alt"></i>
            Logout
          </button>
        </div>
      </div>
      
      <div className="dashboard-content">
        {/* Welcome Section */}
        <div className="welcome-section admin">
          <div className="welcome-content">
            <h1 className="welcome-title">
              Welcome, <span className="highlight">{user?.name || 'Administrator'}</span>!
            </h1>
            <p className="welcome-subtitle">
              System Administrator Dashboard
            </p>
          </div>
          <div className="welcome-actions">
            <button className="btn btn-primary" onClick={fetchDashboardData}>
              <i className="fas fa-sync-alt"></i>
              Refresh Data
            </button>
          </div>
        </div>

        {/* Stats Grid - Simplified */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon" style={{ background: 'rgba(25, 118, 210, 0.1)' }}>
                <i className="fas fa-users" style={{ color: '#1976d2' }}></i>
              </div>
              <div className="stat-info">
                <h3 className="stat-title">Total Students</h3>
                <div className="stat-value" style={{ color: '#1976d2' }}>
                  {stats.totalStudents.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="stat-footer">
              <span className="stat-trend up">
                <i className="fas fa-arrow-up"></i>
                12 new this month
              </span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon" style={{ background: 'rgba(76, 175, 80, 0.1)' }}>
                <i className="fas fa-chart-line" style={{ color: '#4caf50' }}></i>
              </div>
              <div className="stat-info">
                <h3 className="stat-title">Score Records</h3>
                <div className="stat-value" style={{ color: '#4caf50' }}>
                  {stats.totalScores.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="stat-footer">
              <span className="stat-label">Updated today</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon" style={{ background: 'rgba(255, 152, 0, 0.1)' }}>
                <i className="fas fa-calendar-check" style={{ color: '#ff9800' }}></i>
              </div>
              <div className="stat-info">
                <h3 className="stat-title">Attendance</h3>
                <div className="stat-value" style={{ color: '#ff9800' }}>
                  {stats.totalAttendance.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="stat-footer">
              <span className="stat-label">Records</span>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-header">
              <div className="stat-icon" style={{ background: 'rgba(156, 39, 176, 0.1)' }}>
                <i className="fas fa-file-alt" style={{ color: '#9c27b0' }}></i>
              </div>
              <div className="stat-info">
                <h3 className="stat-title">Reports</h3>
                <div className="stat-value" style={{ color: '#9c27b0' }}>
                  {stats.totalReports.toLocaleString()}
                </div>
              </div>
            </div>
            <div className="stat-footer">
              <span className="stat-trend up">
                <i className="fas fa-arrow-up"></i>
                5 generated today
              </span>
            </div>
          </div>
        </div>

        <div className="dashboard-info">
          <p>Dashboard is working! User is authenticated: {user?.name}</p>
          <p>Check browser console for debug logs.</p>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;