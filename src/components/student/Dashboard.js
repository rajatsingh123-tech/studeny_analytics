import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useSocket } from '../../context/SocketContext';
import { studentService } from '../../services/studentService';
import Sidebar from '../common/Sidebar';
import Navbar from '../common/Navbar';
import PerformanceChart from '../common/Charts/PerformanceChart';
import LoadingSpinner, { ContentLoader } from '../common/LoadingSpinner';
import Scores from './Scores';
import Attendance from './Attendance';
import Reports from './Reports';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const { notifications } = useSocket();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    averageScore: 0,
    attendanceRate: 0,
    totalTests: 0,
    totalClasses: 0
  });
  const [recentScores, setRecentScores] = useState([]);
  const [recentAttendance, setRecentAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [performanceData, setPerformanceData] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch performance data
      const performanceRes = await studentService.getPerformance({ weeks: 8 });
      if (performanceRes.data && performanceRes.data.length > 0) {
        const latest = performanceRes.data[performanceRes.data.length - 1];
        setStats({
          averageScore: latest.averageScore,
          attendanceRate: latest.attendanceRate,
          totalTests: latest.totalTests,
          totalClasses: latest.totalClasses
        });
        
        // Prepare chart data
        setPerformanceData({
          labels: performanceRes.data.map(item => `Week ${item.weekNumber}`),
          datasets: [
            {
              label: 'Average Score',
              data: performanceRes.data.map(item => parseFloat(item.averageScore)),
              borderColor: '#1976d2',
              backgroundColor: 'rgba(25, 118, 210, 0.1)',
              fill: true
            },
            {
              label: 'Attendance Rate (%)',
              data: performanceRes.data.map(item => parseFloat(item.attendanceRate)),
              borderColor: '#4caf50',
              backgroundColor: 'rgba(76, 175, 80, 0.1)',
              fill: true
            }
          ]
        });
      }

      // Fetch recent scores
      const scoresRes = await studentService.getScores();
      setRecentScores(scoresRes.data.slice(0, 4));

      // Fetch recent attendance
      const attendanceRes = await studentService.getAttendance();
      setRecentAttendance(attendanceRes.data.slice(0, 4));

    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPerformanceColor = (score) => {
    if (score >= 85) return '#4caf50';
    if (score >= 70) return '#2196f3';
    if (score >= 60) return '#ff9800';
    return '#f44336';
  };

  const getAttendanceColor = (rate) => {
    if (rate >= 90) return '#4caf50';
    if (rate >= 75) return '#2196f3';
    if (rate >= 60) return '#ff9800';
    return '#f44336';
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return { icon: 'fas fa-check-circle', color: '#4caf50' };
      case 'absent': return { icon: 'fas fa-times-circle', color: '#f44336' };
      case 'late': return { icon: 'fas fa-clock', color: '#ff9800' };
      case 'excused': return { icon: 'fas fa-user-check', color: '#2196f3' };
      default: return { icon: 'fas fa-question-circle', color: '#666' };
    }
  };

  if (loading && !performanceData) {
    return (
      <div className="dashboard-container">
        <Navbar />
        <div className="dashboard-content">
          <ContentLoader height={400} />
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-layout">
        <Sidebar />
        
        <div className="dashboard-content">
          <Routes>
            <Route path="/" element={
              <>
                {/* Welcome Section */}
                <div className="welcome-section">
                  <div className="welcome-content">
                    <h1 className="welcome-title">
                      Welcome back, <span className="highlight">{user?.name}</span>!
                    </h1>
                    <p className="welcome-subtitle">
                      Here's your performance overview for this week
                    </p>
                  </div>
                  <div className="welcome-actions">
                    <button className="btn btn-primary">
                      <i className="fas fa-download"></i>
                      Export Report
                    </button>
                    <button className="btn btn-secondary" onClick={fetchDashboardData}>
                      <i className="fas fa-sync-alt"></i>
                      Refresh
                    </button>
                  </div>
                </div>

                {/* Stats Grid */}
                <div className="stats-grid">
                  <div className="stat-card">
                    <div className="stat-header">
                      <div className="stat-icon" style={{ background: 'rgba(25, 118, 210, 0.1)' }}>
                        <i className="fas fa-chart-line" style={{ color: '#1976d2' }}></i>
                      </div>
                      <div className="stat-info">
                        <h3 className="stat-title">Average Score</h3>
                        <div className="stat-value" style={{ color: getPerformanceColor(stats.averageScore) }}>
                          {parseFloat(stats.averageScore).toFixed(1)}
                        </div>
                      </div>
                    </div>
                    <div className="stat-footer">
                      <span className="stat-trend up">
                        <i className="fas fa-arrow-up"></i>
                        2.5% from last week
                      </span>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-header">
                      <div className="stat-icon" style={{ background: 'rgba(76, 175, 80, 0.1)' }}>
                        <i className="fas fa-calendar-check" style={{ color: '#4caf50' }}></i>
                      </div>
                      <div className="stat-info">
                        <h3 className="stat-title">Attendance Rate</h3>
                        <div className="stat-value" style={{ color: getAttendanceColor(stats.attendanceRate) }}>
                          {parseFloat(stats.attendanceRate).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                    <div className="stat-footer">
                      <span className="stat-trend up">
                        <i className="fas fa-arrow-up"></i>
                        1.2% from last week
                      </span>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-header">
                      <div className="stat-icon" style={{ background: 'rgba(255, 152, 0, 0.1)' }}>
                        <i className="fas fa-file-alt" style={{ color: '#ff9800' }}></i>
                      </div>
                      <div className="stat-info">
                        <h3 className="stat-title">Tests Taken</h3>
                        <div className="stat-value" style={{ color: '#ff9800' }}>
                          {stats.totalTests}
                        </div>
                      </div>
                    </div>
                    <div className="stat-footer">
                      <span className="stat-label">This week</span>
                    </div>
                  </div>

                  <div className="stat-card">
                    <div className="stat-header">
                      <div className="stat-icon" style={{ background: 'rgba(156, 39, 176, 0.1)' }}>
                        <i className="fas fa-chalkboard-teacher" style={{ color: '#9c27b0' }}></i>
                      </div>
                      <div className="stat-info">
                        <h3 className="stat-title">Classes Attended</h3>
                        <div className="stat-value" style={{ color: '#9c27b0' }}>
                          {stats.totalClasses}
                        </div>
                      </div>
                    </div>
                    <div className="stat-footer">
                      <span className="stat-label">This week</span>
                    </div>
                  </div>
                </div>

                {/* Performance Chart */}
                {performanceData && (
                  <div className="chart-section">
                    <PerformanceChart 
                      data={performanceData}
                      title="Performance & Attendance Trend"
                      height={350}
                    />
                  </div>
                )}

                {/* Recent Activities */}
                <div className="activities-grid">
                  <div className="activity-card">
                    <div className="card-header">
                      <h3 className="card-title">
                        <i className="fas fa-chart-line"></i>
                        Recent Scores
                      </h3>
                      <button 
                        className="btn-link"
                        onClick={() => navigate('/student/scores')}
                      >
                        View All
                      </button>
                    </div>
                    <div className="card-content">
                      {recentScores.length > 0 ? (
                        <div className="scores-list">
                          {recentScores.map((score) => (
                            <div key={score.id} className="score-item">
                              <div className="score-subject">
                                <div className="subject-icon">
                                  <i className="fas fa-book"></i>
                                </div>
                                <div>
                                  <h4>{score.subject}</h4>
                                  <small>{score.examType} • {score.date}</small>
                                </div>
                              </div>
                              <div className="score-value">
                                <span className="score-number">{score.score}</span>
                                <span className="score-max">/{score.maxScore}</span>
                                <div className={`score-badge ${score.score >= 60 ? 'pass' : 'fail'}`}>
                                  {score.score >= 60 ? 'Pass' : 'Fail'}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="empty-state">
                          <i className="fas fa-chart-line"></i>
                          <p>No scores recorded yet</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="activity-card">
                    <div className="card-header">
                      <h3 className="card-title">
                        <i className="fas fa-calendar-check"></i>
                        Recent Attendance
                      </h3>
                      <button 
                        className="btn-link"
                        onClick={() => navigate('/student/attendance')}
                      >
                        View All
                      </button>
                    </div>
                    <div className="card-content">
                      {recentAttendance.length > 0 ? (
                        <div className="attendance-list">
                          {recentAttendance.map((attendance) => {
                            const status = getStatusIcon(attendance.status);
                            return (
                              <div key={attendance.id} className="attendance-item">
                                <div className="attendance-date">
                                  <div className="date-day">
                                    {new Date(attendance.date).toLocaleDateString('en-US', { weekday: 'short' })}
                                  </div>
                                  <div className="date-number">
                                    {new Date(attendance.date).getDate()}
                                  </div>
                                </div>
                                <div className="attendance-details">
                                  <h4>{attendance.subject}</h4>
                                  <div className="attendance-status">
                                    <i className={status.icon} style={{ color: status.color }}></i>
                                    <span>{attendance.status.charAt(0).toUpperCase() + attendance.status.slice(1)}</span>
                                  </div>
                                </div>
                                <div className="attendance-time">
                                  {attendance.weekNumber ? `Week ${attendance.weekNumber}` : ''}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <div className="empty-state">
                          <i className="fas fa-calendar-check"></i>
                          <p>No attendance records yet</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="quick-actions">
                  <h3 className="section-title">Quick Actions</h3>
                  <div className="actions-grid">
                    <button className="action-btn" onClick={() => navigate('/student/scores')}>
                      <div className="action-icon">
                        <i className="fas fa-chart-bar"></i>
                      </div>
                      <span>View All Scores</span>
                    </button>
                    <button className="action-btn" onClick={() => navigate('/student/attendance')}>
                      <div className="action-icon">
                        <i className="fas fa-calendar-alt"></i>
                      </div>
                      <span>Check Attendance</span>
                    </button>
                    <button className="action-btn" onClick={() => navigate('/student/reports')}>
                      <div className="action-icon">
                        <i className="fas fa-file-pdf"></i>
                      </div>
                      <span>Download Reports</span>
                    </button>
                    <button className="action-btn" onClick={() => navigate('/student/profile')}>
                      <div className="action-icon">
                        <i className="fas fa-user-edit"></i>
                      </div>
                      <span>Update Profile</span>
                    </button>
                  </div>
                </div>
              </>
            } />
            <Route path="scores" element={<Scores />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="reports" element={<Reports />} />
            <Route path="*" element={<Navigate to="/student" />} />
          </Routes>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;