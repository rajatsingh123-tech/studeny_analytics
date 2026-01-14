import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import LoadingSpinner from '../common/LoadingSpinner';
import './Attendance.css';

const Attendance = () => {
  const { user } = useAuth();
  const [attendance, setAttendance] = useState([]);
  const [filteredAttendance, setFilteredAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalClasses: 0,
    attended: 0,
    attendancePercentage: 0,
    byStatus: {
      present: 0,
      absent: 0,
      late: 0,
      excused: 0
    }
  });
  const [filters, setFilters] = useState({
    subject: '',
    status: '',
    weekNumber: '',
    dateFrom: '',
    dateTo: ''
  });
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'calendar'

  useEffect(() => {
    fetchAttendance();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [attendance, filters]);

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const response = await studentService.getAttendance();
      setAttendance(response.data || []);
      
      // Calculate statistics
      if (response.data && response.data.length > 0) {
        const attendanceData = response.data;
        const totalClasses = attendanceData.length;
        const attended = attendanceData.filter(a => 
          a.status === 'present' || a.status === 'late'
        ).length;
        const attendancePercentage = (attended / totalClasses) * 100;
        
        const byStatus = {
          present: attendanceData.filter(a => a.status === 'present').length,
          absent: attendanceData.filter(a => a.status === 'absent').length,
          late: attendanceData.filter(a => a.status === 'late').length,
          excused: attendanceData.filter(a => a.status === 'excused').length
        };
        
        setStats({
          totalClasses,
          attended,
          attendancePercentage: attendancePercentage.toFixed(1),
          byStatus
        });
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...attendance];

    // Apply subject filter
    if (filters.subject) {
      filtered = filtered.filter(record => 
        record.subject.toLowerCase().includes(filters.subject.toLowerCase())
      );
    }

    // Apply status filter
    if (filters.status) {
      filtered = filtered.filter(record => record.status === filters.status);
    }

    // Apply week number filter
    if (filters.weekNumber) {
      filtered = filtered.filter(record => 
        record.weekNumber.toString() === filters.weekNumber
      );
    }

    // Apply date range filter
    if (filters.dateFrom) {
      const fromDate = new Date(filters.dateFrom);
      filtered = filtered.filter(record => new Date(record.date) >= fromDate);
    }

    if (filters.dateTo) {
      const toDate = new Date(filters.dateTo);
      filtered = filtered.filter(record => new Date(record.date) <= toDate);
    }

    // Sort by date (newest first)
    filtered.sort((a, b) => new Date(b.date) - new Date(a.date));

    setFilteredAttendance(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'present': return '#4caf50';
      case 'absent': return '#f44336';
      case 'late': return '#ff9800';
      case 'excused': return '#2196f3';
      default: return '#666';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present': return 'fas fa-check-circle';
      case 'absent': return 'fas fa-times-circle';
      case 'late': return 'fas fa-clock';
      case 'excused': return 'fas fa-user-check';
      default: return 'fas fa-question-circle';
    }
  };

  const getUniqueSubjects = () => {
    const subjects = [...new Set(attendance.map(record => record.subject))];
    return subjects.sort();
  };

  const getUniqueWeeks = () => {
    const weeks = [...new Set(attendance.map(record => record.weekNumber))];
    return weeks.sort((a, b) => a - b);
  };

  const exportToCSV = () => {
    const headers = ['Date', 'Subject', 'Status', 'Week', 'Remarks'];
    const csvContent = [
      headers.join(','),
      ...filteredAttendance.map(record => [
        record.date,
        record.subject,
        record.status,
        record.weekNumber,
        record.remarks || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${user?.studentId || 'student'}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const getAttendanceTrend = () => {
    if (filteredAttendance.length < 2) return 'stable';
    
    const recent = filteredAttendance.slice(0, 4);
    const presentCount = recent.filter(r => 
      r.status === 'present' || r.status === 'late'
    ).length;
    
    const percentage = (presentCount / recent.length) * 100;
    
    if (percentage > stats.attendancePercentage + 5) return 'improving';
    if (percentage < stats.attendancePercentage - 5) return 'declining';
    return 'stable';
  };

  if (loading) {
    return (
      <div className="attendance-container">
        <div className="attendance-header">
          <h1>My Attendance</h1>
        </div>
        <div className="loading-container">
          <LoadingSpinner size="large" />
          <p>Loading attendance records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="attendance-container">
      <div className="attendance-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-calendar-check"></i>
            My Attendance
          </h1>
          <p className="header-subtitle">
            Track your class attendance and punctuality
          </p>
        </div>
        <div className="header-actions">
          <div className="view-toggle">
            <button
              className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => setViewMode('table')}
            >
              <i className="fas fa-table"></i>
              Table
            </button>
            <button
              className={`view-btn ${viewMode === 'calendar' ? 'active' : ''}`}
              onClick={() => setViewMode('calendar')}
            >
              <i className="fas fa-calendar-alt"></i>
              Calendar
            </button>
          </div>
          <button className="btn btn-primary" onClick={fetchAttendance}>
            <i className="fas fa-sync-alt"></i>
            Refresh
          </button>
          <button className="btn btn-secondary" onClick={exportToCSV}>
            <i className="fas fa-download"></i>
            Export CSV
          </button>
        </div>
      </div>

      {/* Stats Overview */}
      <div className="stats-overview">
        <div className="main-stat">
          <div className="stat-circle">
            <div className="circle-progress" style={{
              background: `conic-gradient(#4caf50 ${stats.attendancePercentage * 3.6}deg, #e0e0e0 0deg)`
            }}>
              <div className="circle-inner">
                <span className="percentage">{stats.attendancePercentage}%</span>
                <small>Attendance</small>
              </div>
            </div>
          </div>
          <div className="stat-details">
            <h3>Attendance Overview</h3>
            <div className="detail-item">
              <span className="label">Classes Attended:</span>
              <span className="value">{stats.attended} of {stats.totalClasses}</span>
            </div>
            <div className="detail-item">
              <span className="label">Trend:</span>
              <span className={`trend ${getAttendanceTrend()}`}>
                <i className={`fas fa-arrow-${getAttendanceTrend() === 'improving' ? 'up' : 'down'}`}></i>
                {getAttendanceTrend() === 'improving' ? 'Improving' : 
                 getAttendanceTrend() === 'declining' ? 'Declining' : 'Stable'}
              </span>
            </div>
            <div className="detail-item">
              <span className="label">Last Update:</span>
              <span className="value">Today</span>
            </div>
          </div>
        </div>

        <div className="status-breakdown">
          <h4>Status Breakdown</h4>
          <div className="breakdown-grid">
            <div className="breakdown-item present">
              <div className="breakdown-icon">
                <i className="fas fa-check-circle"></i>
              </div>
              <div className="breakdown-info">
                <span className="count">{stats.byStatus.present}</span>
                <span className="label">Present</span>
              </div>
              <div className="breakdown-percentage">
                {((stats.byStatus.present / stats.totalClasses) * 100).toFixed(1)}%
              </div>
            </div>

            <div className="breakdown-item absent">
              <div className="breakdown-icon">
                <i className="fas fa-times-circle"></i>
              </div>
              <div className="breakdown-info">
                <span className="count">{stats.byStatus.absent}</span>
                <span className="label">Absent</span>
              </div>
              <div className="breakdown-percentage">
                {((stats.byStatus.absent / stats.totalClasses) * 100).toFixed(1)}%
              </div>
            </div>

            <div className="breakdown-item late">
              <div className="breakdown-icon">
                <i className="fas fa-clock"></i>
              </div>
              <div className="breakdown-info">
                <span className="count">{stats.byStatus.late}</span>
                <span className="label">Late</span>
              </div>
              <div className="breakdown-percentage">
                {((stats.byStatus.late / stats.totalClasses) * 100).toFixed(1)}%
              </div>
            </div>

            <div className="breakdown-item excused">
              <div className="breakdown-icon">
                <i className="fas fa-user-check"></i>
              </div>
              <div className="breakdown-info">
                <span className="count">{stats.byStatus.excused}</span>
                <span className="label">Excused</span>
              </div>
              <div className="breakdown-percentage">
                {((stats.byStatus.excused / stats.totalClasses) * 100).toFixed(1)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-row">
          <div className="filter-group">
            <label htmlFor="subject">
              <i className="fas fa-book"></i>
              Subject
            </label>
            <select
              id="subject"
              name="subject"
              value={filters.subject}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="">All Subjects</option>
              {getUniqueSubjects().map(subject => (
                <option key={subject} value={subject}>{subject}</option>
              ))}
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="status">
              <i className="fas fa-info-circle"></i>
              Status
            </label>
            <select
              id="status"
              name="status"
              value={filters.status}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="">All Status</option>
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
              <option value="excused">Excused</option>
            </select>
          </div>

          <div className="filter-group">
            <label htmlFor="weekNumber">
              <i className="fas fa-calendar-week"></i>
              Week
            </label>
            <select
              id="weekNumber"
              name="weekNumber"
              value={filters.weekNumber}
              onChange={handleFilterChange}
              className="filter-select"
            >
              <option value="">All Weeks</option>
              {getUniqueWeeks().map(week => (
                <option key={week} value={week}>Week {week}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="filter-row">
          <div className="filter-group">
            <label htmlFor="dateFrom">
              <i className="fas fa-calendar-alt"></i>
              From Date
            </label>
            <input
              type="date"
              id="dateFrom"
              name="dateFrom"
              value={filters.dateFrom}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label htmlFor="dateTo">
              <i className="fas fa-calendar-alt"></i>
              To Date
            </label>
            <input
              type="date"
              id="dateTo"
              name="dateTo"
              value={filters.dateTo}
              onChange={handleFilterChange}
              className="filter-input"
            />
          </div>

          <div className="filter-group">
            <label>&nbsp;</label>
            <button
              className="btn btn-secondary"
              onClick={() => setFilters({
                subject: '',
                status: '',
                weekNumber: '',
                dateFrom: '',
                dateTo: ''
              })}
            >
              <i className="fas fa-times"></i>
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Info */}
      <div className="results-info">
        <p>
          Showing <strong>{filteredAttendance.length}</strong> of <strong>{attendance.length}</strong> attendance records
          {filters.subject && ` for ${filters.subject}`}
          {filters.status && ` with status: ${filters.status}`}
        </p>
      </div>

      {/* Attendance View */}
      {viewMode === 'table' ? (
        <div className="attendance-table-container">
          {filteredAttendance.length > 0 ? (
            <table className="attendance-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Day</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Week</th>
                  <th>Remarks</th>
                </tr>
              </thead>
              <tbody>
                {filteredAttendance.map((record) => (
                  <tr key={record.id} className="attendance-row">
                    <td>
                      <div className="date-cell">
                        <span className="date-full">
                          {new Date(record.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          })}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="day-badge">
                        {new Date(record.date).toLocaleDateString('en-US', { weekday: 'short' })}
                      </span>
                    </td>
                    <td>
                      <div className="subject-cell">
                        <div className="subject-icon">
                          <i className="fas fa-book"></i>
                        </div>
                        <span className="subject-name">{record.subject}</span>
                      </div>
                    </td>
                    <td>
                      <div 
                        className="status-badge"
                        style={{ 
                          backgroundColor: `${getStatusColor(record.status)}15`,
                          color: getStatusColor(record.status),
                          borderColor: getStatusColor(record.status)
                        }}
                      >
                        <i className={getStatusIcon(record.status)}></i>
                        <span>{record.status.charAt(0).toUpperCase() + record.status.slice(1)}</span>
                      </div>
                    </td>
                    <td>
                      <span className="week-badge">
                        Week {record.weekNumber}
                      </span>
                    </td>
                    <td>
                      <div className="remarks-cell">
                        {record.remarks || (
                          <span className="no-remarks">No remarks</span>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <i className="fas fa-calendar-times"></i>
              </div>
              <h3>No Attendance Records Found</h3>
              <p>
                {attendance.length === 0 
                  ? "No attendance records available yet. Records will appear here once they're updated."
                  : "No records match your current filters. Try adjusting your search criteria."}
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="calendar-view">
          <div className="calendar-placeholder">
            <i className="fas fa-calendar-alt"></i>
            <h3>Calendar View</h3>
            <p>Calendar view will be available in the next update</p>
            <button className="btn btn-primary" onClick={() => setViewMode('table')}>
              Switch to Table View
            </button>
          </div>
        </div>
      )}

      {/* Attendance Summary */}
      {filteredAttendance.length > 0 && (
        <div className="attendance-summary">
          <h3>
            <i className="fas fa-chart-bar"></i>
            Attendance Analysis
          </h3>
          <div className="summary-grid">
            <div className="summary-card">
              <h4>Weekly Attendance Pattern</h4>
              <div className="week-pattern">
                {Object.entries(
                  filteredAttendance.reduce((acc, record) => {
                    const day = new Date(record.date).getDay();
                    if (!acc[day]) {
                      acc[day] = { total: 0, present: 0 };
                    }
                    acc[day].total++;
                    if (record.status === 'present' || record.status === 'late') {
                      acc[day].present++;
                    }
                    return acc;
                  }, {})
                ).sort(([a], [b]) => a - b).map(([day, data]) => {
                  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
                  const percentage = (data.present / data.total) * 100;
                  
                  return (
                    <div key={day} className="day-item">
                      <div className="day-name">{dayNames[day]}</div>
                      <div className="day-bar-container">
                        <div 
                          className="day-bar"
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: percentage >= 80 ? '#4caf50' : 
                                           percentage >= 60 ? '#ff9800' : '#f44336'
                          }}
                        ></div>
                      </div>
                      <div className="day-stats">
                        <span className="day-percentage">{percentage.toFixed(0)}%</span>
                        <span className="day-count">({data.present}/{data.total})</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="summary-card">
              <h4>Subject-wise Attendance</h4>
              <div className="subject-attendance">
                {Object.entries(
                  filteredAttendance.reduce((acc, record) => {
                    if (!acc[record.subject]) {
                      acc[record.subject] = { total: 0, present: 0 };
                    }
                    acc[record.subject].total++;
                    if (record.status === 'present' || record.status === 'late') {
                      acc[record.subject].present++;
                    }
                    return acc;
                  }, {})
                ).map(([subject, data]) => {
                  const percentage = (data.present / data.total) * 100;
                  
                  return (
                    <div key={subject} className="subject-item">
                      <div className="subject-header">
                        <span className="subject-name">{subject}</span>
                        <span className="subject-percentage">{percentage.toFixed(1)}%</span>
                      </div>
                      <div className="subject-bar-container">
                        <div 
                          className="subject-bar"
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: percentage >= 80 ? '#4caf50' : 
                                           percentage >= 60 ? '#ff9800' : '#f44336'
                          }}
                        ></div>
                      </div>
                      <div className="subject-details">
                        <span className="subject-present">Present: {data.present}</span>
                        <span className="subject-total">Total: {data.total}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Attendance;