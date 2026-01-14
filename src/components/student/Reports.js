import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import LoadingSpinner from '../common/LoadingSpinner';
import './Reports.css';

const Reports = () => {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [filters, setFilters] = useState({
    year: new Date().getFullYear(),
    weekNumber: '',
    performance: ''
  });
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'detail'

  useEffect(() => {
    fetchReports();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [reports, filters]);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const response = await studentService.getReports();
      setReports(response.data || []);
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...reports];

    // Apply year filter
    if (filters.year) {
      filtered = filtered.filter(report => report.year === parseInt(filters.year));
    }

    // Apply week filter
    if (filters.weekNumber) {
      filtered = filtered.filter(report => 
        report.weekNumber.toString() === filters.weekNumber
      );
    }

    // Apply performance filter
    if (filters.performance) {
      filtered = filtered.filter(report => 
        report.overallPerformance === filters.performance
      );
    }

    // Sort by week number (descending)
    filtered.sort((a, b) => b.weekNumber - a.weekNumber);

    setFilteredReports(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleReportClick = (report) => {
    setSelectedReport(report);
    setViewMode('detail');
  };

  const getPerformanceColor = (performance) => {
    switch (performance) {
      case 'excellent': return '#4caf50';
      case 'good': return '#2196f3';
      case 'average': return '#ff9800';
      case 'needs_improvement': return '#f44336';
      default: return '#666';
    }
  };

  const getPerformanceIcon = (performance) => {
    switch (performance) {
      case 'excellent': return 'fas fa-trophy';
      case 'good': return 'fas fa-star';
      case 'average': return 'fas fa-chart-line';
      case 'needs_improvement': return 'fas fa-exclamation-triangle';
      default: return 'fas fa-chart-bar';
    }
  };

  const getUniqueYears = () => {
    const years = [...new Set(reports.map(report => report.year))];
    return years.sort((a, b) => b - a);
  };

  const getUniqueWeeks = () => {
    const weeks = [...new Set(reports.map(report => report.weekNumber))];
    return weeks.sort((a, b) => b - a);
  };

  const generateReportPDF = (report) => {
    // This would typically call a backend API to generate PDF
    alert(`Generating PDF for Week ${report.weekNumber} report...`);
  };

  const exportAllReports = () => {
    const data = {
      student: user,
      reports: filteredReports,
      generatedAt: new Date().toISOString()
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `reports_${user?.studentId || 'student'}_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="reports-container">
        <div className="reports-header">
          <h1>My Reports</h1>
        </div>
        <div className="loading-container">
          <LoadingSpinner size="large" />
          <p>Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="reports-container">
      {viewMode === 'list' ? (
        <>
          <div className="reports-header">
            <div className="header-content">
              <h1>
                <i className="fas fa-file-alt"></i>
                My Reports
              </h1>
              <p className="header-subtitle">
                Weekly performance reports and analytics
              </p>
            </div>
            <div className="header-actions">
              <button className="btn btn-primary" onClick={fetchReports}>
                <i className="fas fa-sync-alt"></i>
                Refresh
              </button>
              <button className="btn btn-secondary" onClick={exportAllReports}>
                <i className="fas fa-download"></i>
                Export All
              </button>
            </div>
          </div>

          {/* Filters */}
          <div className="filters-section">
            <div className="filter-row">
              <div className="filter-group">
                <label htmlFor="year">
                  <i className="fas fa-calendar"></i>
                  Year
                </label>
                <select
                  id="year"
                  name="year"
                  value={filters.year}
                  onChange={handleFilterChange}
                  className="filter-select"
                >
                  {getUniqueYears().map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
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

              <div className="filter-group">
                <label htmlFor="performance">
                  <i className="fas fa-chart-line"></i>
                  Performance
                </label>
                <select
                  id="performance"
                  name="performance"
                  value={filters.performance}
                  onChange={handleFilterChange}
                  className="filter-select"
                >
                  <option value="">All Performance</option>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="average">Average</option>
                  <option value="needs_improvement">Needs Improvement</option>
                </select>
              </div>

              <div className="filter-group">
                <label>&nbsp;</label>
                <button
                  className="btn btn-secondary"
                  onClick={() => setFilters({
                    year: new Date().getFullYear(),
                    weekNumber: '',
                    performance: ''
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
              Showing <strong>{filteredReports.length}</strong> of <strong>{reports.length}</strong> reports
            </p>
          </div>

          {/* Reports Grid */}
          {filteredReports.length > 0 ? (
            <div className="reports-grid">
              {filteredReports.map((report) => (
                <div 
                  key={report.id} 
                  className="report-card"
                  onClick={() => handleReportClick(report)}
                >
                  <div className="report-header">
                    <div className="report-week">
                      <span className="week-number">Week {report.weekNumber}</span>
                      <span className="report-year">{report.year}</span>
                    </div>
                    <div 
                      className="performance-badge"
                      style={{ 
                        backgroundColor: `${getPerformanceColor(report.overallPerformance)}15`,
                        color: getPerformanceColor(report.overallPerformance)
                      }}
                    >
                      <i className={getPerformanceIcon(report.overallPerformance)}></i>
                      <span>{report.overallPerformance.replace('_', ' ')}</span>
                    </div>
                  </div>

                  <div className="report-dates">
                    <div className="date-range">
                      <i className="fas fa-calendar-alt"></i>
                      {new Date(report.startDate).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      })} - {new Date(report.endDate).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric', 
                        year: 'numeric' 
                      })}
                    </div>
                    <div className="report-generated">
                      Generated: {new Date(report.generatedAt).toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      })}
                    </div>
                  </div>

                  <div className="report-stats">
                    <div className="stat-item">
                      <div className="stat-icon" style={{ color: '#4caf50' }}>
                        <i className="fas fa-chart-line"></i>
                      </div>
                      <div className="stat-info">
                        <div className="stat-label">Average Score</div>
                        <div className="stat-value">{report.scoreSummary.averageScore.toFixed(1)}</div>
                      </div>
                    </div>

                    <div className="stat-item">
                      <div className="stat-icon" style={{ color: '#2196f3' }}>
                        <i className="fas fa-calendar-check"></i>
                      </div>
                      <div className="stat-info">
                        <div className="stat-label">Attendance</div>
                        <div className="stat-value">{report.attendanceSummary.attendancePercentage}%</div>
                      </div>
                    </div>
                  </div>

                  <div className="report-subjects">
                    <div className="subjects-header">
                      <span>Subject Performance</span>
                      <span>Avg Score</span>
                    </div>
                    {report.scoreSummary.subjects.slice(0, 3).map((subject, index) => (
                      <div key={index} className="subject-item">
                        <span className="subject-name">{subject.subject}</span>
                        <span className="subject-score">{subject.averageScore.toFixed(1)}</span>
                      </div>
                    ))}
                    {report.scoreSummary.subjects.length > 3 && (
                      <div className="more-subjects">
                        +{report.scoreSummary.subjects.length - 3} more subjects
                      </div>
                    )}
                  </div>

                  <div className="report-actions">
                    <button 
                      className="action-btn view-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReportClick(report);
                      }}
                    >
                      <i className="fas fa-eye"></i>
                      View Details
                    </button>
                    <button 
                      className="action-btn download-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        generateReportPDF(report);
                      }}
                    >
                      <i className="fas fa-download"></i>
                      Download
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">
                <i className="fas fa-file-alt"></i>
              </div>
              <h3>No Reports Found</h3>
              <p>
                {reports.length === 0 
                  ? "No reports available yet. Reports will appear here once they're generated."
                  : "No reports match your current filters. Try adjusting your search criteria."}
              </p>
              {reports.length > 0 && (
                <button
                  className="btn btn-primary"
                  onClick={() => setFilters({
                    year: new Date().getFullYear(),
                    weekNumber: '',
                    performance: ''
                  })}
                >
                  <i className="fas fa-redo"></i>
                  Reset Filters
                </button>
              )}
            </div>
          )}

          {/* Report Summary */}
          {filteredReports.length > 0 && (
            <div className="reports-summary">
              <h3>
                <i className="fas fa-chart-pie"></i>
                Reports Summary
              </h3>
              <div className="summary-content">
                <div className="summary-card">
                  <h4>Performance Distribution</h4>
                  <div className="performance-distribution">
                    {['excellent', 'good', 'average', 'needs_improvement'].map(level => {
                      const count = filteredReports.filter(r => r.overallPerformance === level).length;
                      const percentage = (count / filteredReports.length) * 100;
                      
                      return (
                        <div key={level} className="performance-item">
                          <div className="performance-header">
                            <div className="performance-label">
                              <div 
                                className="color-dot"
                                style={{ backgroundColor: getPerformanceColor(level) }}
                              ></div>
                              <span>{level.replace('_', ' ')}</span>
                            </div>
                            <span className="performance-count">{count}</span>
                          </div>
                          <div className="performance-bar-container">
                            <div 
                              className="performance-bar"
                              style={{ 
                                width: `${percentage}%`,
                                backgroundColor: getPerformanceColor(level)
                              }}
                            ></div>
                          </div>
                          <span className="performance-percentage">
                            {percentage.toFixed(1)}%
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="summary-card">
                  <h4>Trend Analysis</h4>
                  <div className="trend-analysis">
                    <div className="trend-item">
                      <div className="trend-label">
                        <i className="fas fa-chart-line" style={{ color: '#4caf50' }}></i>
                        <span>Best Average Score</span>
                      </div>
                      <div className="trend-value">
                        {Math.max(...filteredReports.map(r => r.scoreSummary.averageScore)).toFixed(1)}
                      </div>
                    </div>
                    <div className="trend-item">
                      <div className="trend-label">
                        <i className="fas fa-calendar-check" style={{ color: '#2196f3' }}></i>
                        <span>Best Attendance</span>
                      </div>
                      <div className="trend-value">
                        {Math.max(...filteredReports.map(r => r.attendanceSummary.attendancePercentage)).toFixed(1)}%
                      </div>
                    </div>
                    <div className="trend-item">
                      <div className="trend-label">
                        <i className="fas fa-chart-bar" style={{ color: '#ff9800' }}></i>
                        <span>Most Improved</span>
                      </div>
                      <div className="trend-value">
                        Week {filteredReports.length > 1 ? 
                          filteredReports.sort((a, b) => 
                            b.scoreSummary.averageScore - a.scoreSummary.averageScore
                          )[0].weekNumber : 'N/A'}
                      </div>
                    </div>
                    <div className="trend-item">
                      <div className="trend-label">
                        <i className="fas fa-trophy" style={{ color: '#9c27b0' }}></i>
                        <span>Excellent Reports</span>
                      </div>
                      <div className="trend-value">
                        {filteredReports.filter(r => r.overallPerformance === 'excellent').length}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <ReportDetail 
          report={selectedReport} 
          onBack={() => setViewMode('list')}
          onDownload={generateReportPDF}
        />
      )}
    </div>
  );
};

const ReportDetail = ({ report, onBack, onDownload }) => {
  if (!report) {
    return (
      <div className="report-detail">
        <div className="detail-header">
          <button className="back-btn" onClick={onBack}>
            <i className="fas fa-arrow-left"></i>
            Back to Reports
          </button>
        </div>
        <div className="empty-state">
          <div className="empty-icon">
            <i className="fas fa-exclamation-circle"></i>
          </div>
          <h3>Report Not Found</h3>
          <p>The requested report could not be found.</p>
          <button className="btn btn-primary" onClick={onBack}>
            Back to Reports
          </button>
        </div>
      </div>
    );
  }

  const getPerformanceColor = (performance) => {
    switch (performance) {
      case 'excellent': return '#4caf50';
      case 'good': return '#2196f3';
      case 'average': return '#ff9800';
      case 'needs_improvement': return '#f44336';
      default: return '#666';
    }
  };

  const getPerformanceIcon = (performance) => {
    switch (performance) {
      case 'excellent': return 'fas fa-trophy';
      case 'good': return 'fas fa-star';
      case 'average': return 'fas fa-chart-line';
      case 'needs_improvement': return 'fas fa-exclamation-triangle';
      default: return 'fas fa-chart-bar';
    }
  };

  return (
    <div className="report-detail">
      <div className="detail-header">
        <button className="back-btn" onClick={onBack}>
          <i className="fas fa-arrow-left"></i>
          Back to Reports
        </button>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => onDownload(report)}>
            <i className="fas fa-print"></i>
            Print
          </button>
          <button className="btn btn-primary" onClick={() => onDownload(report)}>
            <i className="fas fa-download"></i>
            Download PDF
          </button>
        </div>
      </div>

      <div className="report-content">
        {/* Report Header */}
        <div className="report-header-detail">
          <div className="header-main">
            <h1>Weekly Performance Report</h1>
            <div className="report-meta">
              <div className="meta-item">
                <i className="fas fa-calendar-week"></i>
                <span>Week {report.weekNumber} • {report.year}</span>
              </div>
              <div className="meta-item">
                <i className="fas fa-calendar-alt"></i>
                <span>
                  {new Date(report.startDate).toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })} - {new Date(report.endDate).toLocaleDateString('en-US', { 
                    month: 'long', 
                    day: 'numeric', 
                    year: 'numeric' 
                  })}
                </span>
              </div>
              <div className="meta-item">
                <i className="fas fa-user-graduate"></i>
                <span>Generated by: {report.generatedBy || 'System Administrator'}</span>
              </div>
            </div>
          </div>
          <div 
            className="performance-overview"
            style={{ 
              backgroundColor: `${getPerformanceColor(report.overallPerformance)}15`,
              borderColor: getPerformanceColor(report.overallPerformance)
            }}
          >
            <div className="performance-icon">
              <i 
                className={getPerformanceIcon(report.overallPerformance)}
                style={{ color: getPerformanceColor(report.overallPerformance) }}
              ></i>
            </div>
            <div className="performance-info">
              <div className="performance-label">Overall Performance</div>
              <div 
                className="performance-grade"
                style={{ color: getPerformanceColor(report.overallPerformance) }}
              >
                {report.overallPerformance.replace('_', ' ').toUpperCase()}
              </div>
            </div>
          </div>
        </div>

        {/* Key Metrics */}
        <div className="key-metrics">
          <div className="metric-card">
            <div className="metric-icon" style={{ background: 'rgba(76, 175, 80, 0.1)' }}>
              <i className="fas fa-chart-line" style={{ color: '#4caf50' }}></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{report.scoreSummary.averageScore.toFixed(1)}</div>
              <div className="metric-label">Average Score</div>
              <div className="metric-subtext">Out of 100</div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon" style={{ background: 'rgba(33, 150, 243, 0.1)' }}>
              <i className="fas fa-calendar-check" style={{ color: '#2196f3' }}></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{report.attendanceSummary.attendancePercentage}%</div>
              <div className="metric-label">Attendance Rate</div>
              <div className="metric-subtext">
                {report.attendanceSummary.attended} of {report.attendanceSummary.totalClasses} classes
              </div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon" style={{ background: 'rgba(255, 152, 0, 0.1)' }}>
              <i className="fas fa-book" style={{ color: '#ff9800' }}></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">{report.scoreSummary.subjects.length}</div>
              <div className="metric-label">Subjects</div>
              <div className="metric-subtext">With recorded scores</div>
            </div>
          </div>

          <div className="metric-card">
            <div className="metric-icon" style={{ background: 'rgba(156, 39, 176, 0.1)' }}>
              <i className="fas fa-chart-bar" style={{ color: '#9c27b0' }}></i>
            </div>
            <div className="metric-content">
              <div className="metric-value">
                {report.scoreSummary.subjects.reduce((sum, sub) => sum + sub.testsCount, 0)}
              </div>
              <div className="metric-label">Tests Taken</div>
              <div className="metric-subtext">This week</div>
            </div>
          </div>
        </div>

        {/* Subject Performance */}
        <div className="section">
          <h2>
            <i className="fas fa-book"></i>
            Subject-wise Performance
          </h2>
          <div className="subject-performance">
            <table className="subject-table">
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Average Score</th>
                  <th>Tests Count</th>
                  <th>Performance</th>
                </tr>
              </thead>
              <tbody>
                {report.scoreSummary.subjects.map((subject, index) => {
                  const getSubjectPerformance = (score) => {
                    if (score >= 85) return 'Excellent';
                    if (score >= 70) return 'Good';
                    if (score >= 60) return 'Average';
                    return 'Needs Improvement';
                  };

                  const performance = getSubjectPerformance(subject.averageScore);
                  const color = getPerformanceColor(performance.toLowerCase().replace(' ', '_'));

                  return (
                    <tr key={index}>
                      <td>
                        <div className="subject-cell">
                          <div className="subject-icon">
                            <i className="fas fa-book"></i>
                          </div>
                          <span>{subject.subject}</span>
                        </div>
                      </td>
                      <td>
                        <div className="score-cell">
                          <span className="score-value">{subject.averageScore.toFixed(1)}</span>
                          <div className="score-bar-container">
                            <div 
                              className="score-bar"
                              style={{ 
                                width: `${subject.averageScore}%`,
                                backgroundColor: color
                              }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="tests-count">{subject.testsCount} test(s)</span>
                      </td>
                      <td>
                        <div 
                          className="performance-tag"
                          style={{ 
                            backgroundColor: `${color}15`,
                            color: color,
                            borderColor: color
                          }}
                        >
                          {performance}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Attendance Details */}
        <div className="section">
          <h2>
            <i className="fas fa-calendar-check"></i>
            Attendance Details
          </h2>
          <div className="attendance-details">
            <div className="attendance-stats">
              <div className="stat-card">
                <div className="stat-header">
                  <h3>Attendance Summary</h3>
                  <div 
                    className="attendance-percentage"
                    style={{ 
                      color: report.attendanceSummary.attendancePercentage >= 80 ? '#4caf50' :
                             report.attendanceSummary.attendancePercentage >= 60 ? '#ff9800' : '#f44336'
                    }}
                  >
                    {report.attendanceSummary.attendancePercentage}%
                  </div>
                </div>
                <div className="stat-breakdown">
                  <div className="breakdown-item present">
                    <span className="label">Present</span>
                    <span className="value">{report.attendanceSummary.attended}</span>
                  </div>
                  <div className="breakdown-item absent">
                    <span className="label">Absent</span>
                    <span className="value">
                      {report.attendanceSummary.totalClasses - report.attendanceSummary.attended}
                    </span>
                  </div>
                  <div className="breakdown-item total">
                    <span className="label">Total Classes</span>
                    <span className="value">{report.attendanceSummary.totalClasses}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Comments & Recommendations */}
        <div className="section">
          <h2>
            <i className="fas fa-comment"></i>
            Comments & Recommendations
          </h2>
          <div className="comments-section">
            <div className="comments-card">
              <div className="comments-content">
                <p>{report.comments || 'No specific comments provided for this week.'}</p>
              </div>
              <div className="recommendations">
                <h4>Recommendations:</h4>
                <ul>
                  {report.overallPerformance === 'excellent' && (
                    <>
                      <li>Maintain the excellent performance level</li>
                      <li>Consider taking advanced topics in strong subjects</li>
                      <li>Help peers who may be struggling</li>
                    </>
                  )}
                  {report.overallPerformance === 'good' && (
                    <>
                      <li>Focus on improving weaker subjects</li>
                      <li>Increase study time by 1-2 hours per week</li>
                      <li>Participate more in class discussions</li>
                    </>
                  )}
                  {report.overallPerformance === 'average' && (
                    <>
                      <li>Increase study time by 3-4 hours per week</li>
                      <li>Seek help from teachers in weaker subjects</li>
                      <li>Join study groups for better understanding</li>
                    </>
                  )}
                  {report.overallPerformance === 'needs_improvement' && (
                    <>
                      <li>Immediate attention needed for improvement</li>
                      <li>Schedule meetings with all subject teachers</li>
                      <li>Consider additional tutoring sessions</li>
                      <li>Increase study time significantly</li>
                    </>
                  )}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Report Footer */}
        <div className="report-footer">
          <div className="footer-content">
            <div className="signature">
              <div className="signature-line"></div>
              <p>System Administrator</p>
              <p>Student Analytics Performance System</p>
            </div>
            <div className="report-info">
              <p>
                <i className="fas fa-info-circle"></i>
                Report generated on {new Date(report.generatedAt).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
              <p className="disclaimer">
                This report is generated automatically based on recorded data. 
                For any discrepancies, please contact the system administrator.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Reports;