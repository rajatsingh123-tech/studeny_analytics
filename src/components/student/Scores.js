import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { studentService } from '../../services/studentService';
import LoadingSpinner from '../common/LoadingSpinner';
import './Scores.css';

const Scores = () => {
  const { user } = useAuth();
  const [scores, setScores] = useState([]);
  const [filteredScores, setFilteredScores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    subject: '',
    examType: '',
    weekNumber: '',
    sortBy: 'date',
    sortOrder: 'desc'
  });
  const [stats, setStats] = useState({
    average: 0,
    highest: 0,
    lowest: 0,
    totalTests: 0
  });

  useEffect(() => {
    fetchScores();
  }, []);

  useEffect(() => {
    applyFilters();
  }, [scores, filters]);

  const fetchScores = async () => {
    try {
      setLoading(true);
      const response = await studentService.getScores();
      setScores(response.data || []);
      
      // Calculate statistics
      if (response.data && response.data.length > 0) {
        const scoresData = response.data;
        const total = scoresData.reduce((sum, score) => sum + score.score, 0);
        const average = total / scoresData.length;
        const highest = Math.max(...scoresData.map(s => s.score));
        const lowest = Math.min(...scoresData.map(s => s.score));
        
        setStats({
          average: average.toFixed(1),
          highest,
          lowest,
          totalTests: scoresData.length
        });
      }
    } catch (error) {
      console.error('Error fetching scores:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...scores];

    // Apply subject filter
    if (filters.subject) {
      filtered = filtered.filter(score => 
        score.subject.toLowerCase().includes(filters.subject.toLowerCase())
      );
    }

    // Apply exam type filter
    if (filters.examType) {
      filtered = filtered.filter(score => score.examType === filters.examType);
    }

    // Apply week number filter
    if (filters.weekNumber) {
      filtered = filtered.filter(score => 
        score.weekNumber.toString() === filters.weekNumber
      );
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue, bValue;
      
      switch (filters.sortBy) {
        case 'score':
          aValue = a.score;
          bValue = b.score;
          break;
        case 'subject':
          aValue = a.subject.toLowerCase();
          bValue = b.subject.toLowerCase();
          break;
        case 'date':
        default:
          aValue = new Date(a.date);
          bValue = new Date(b.date);
      }

      if (filters.sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredScores(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSortChange = (sortBy) => {
    setFilters(prev => ({
      ...prev,
      sortBy,
      sortOrder: prev.sortBy === sortBy && prev.sortOrder === 'desc' ? 'asc' : 'desc'
    }));
  };

  const getGradeColor = (score) => {
    if (score >= 90) return '#4caf50';
    if (score >= 80) return '#8bc34a';
    if (score >= 70) return '#ffc107';
    if (score >= 60) return '#ff9800';
    return '#f44336';
  };

  const getGradeLabel = (score) => {
    if (score >= 90) return 'A';
    if (score >= 80) return 'B';
    if (score >= 70) return 'C';
    if (score >= 60) return 'D';
    return 'F';
  };

  const getUniqueSubjects = () => {
    const subjects = [...new Set(scores.map(score => score.subject))];
    return subjects.sort();
  };

  const getUniqueWeeks = () => {
    const weeks = [...new Set(scores.map(score => score.weekNumber))];
    return weeks.sort((a, b) => a - b);
  };

  const exportToCSV = () => {
    const headers = ['Subject', 'Exam Type', 'Score', 'Max Score', 'Date', 'Week', 'Grade'];
    const csvContent = [
      headers.join(','),
      ...filteredScores.map(score => [
        score.subject,
        score.examType,
        score.score,
        score.maxScore || 100,
        score.date,
        score.weekNumber,
        getGradeLabel(score.score)
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `scores_${user?.studentId || 'student'}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="scores-container">
        <div className="scores-header">
          <h1>My Scores</h1>
        </div>
        <div className="loading-container">
          <LoadingSpinner size="large" />
          <p>Loading scores...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="scores-container">
      <div className="scores-header">
        <div className="header-content">
          <h1>
            <i className="fas fa-chart-line"></i>
            My Scores
          </h1>
          <p className="header-subtitle">
            Track your academic performance across all subjects
          </p>
        </div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={fetchScores}>
            <i className="fas fa-sync-alt"></i>
            Refresh
          </button>
          <button className="btn btn-secondary" onClick={exportToCSV}>
            <i className="fas fa-download"></i>
            Export CSV
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-calculator"></i>
          </div>
          <div className="stat-content">
            <h3>Average Score</h3>
            <div className="stat-value">{stats.average}</div>
            <div className="stat-label">Out of 100</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-trophy"></i>
          </div>
          <div className="stat-content">
            <h3>Highest Score</h3>
            <div className="stat-value" style={{ color: '#4caf50' }}>
              {stats.highest}
            </div>
            <div className="stat-label">Best Performance</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-chart-line"></i>
          </div>
          <div className="stat-content">
            <h3>Total Tests</h3>
            <div className="stat-value">{stats.totalTests}</div>
            <div className="stat-label">Tests Taken</div>
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-icon">
            <i className="fas fa-target"></i>
          </div>
          <div className="stat-content">
            <h3>Goal Progress</h3>
            <div className="stat-value">
              {stats.average >= 75 ? 'On Track' : 'Needs Work'}
            </div>
            <div className="stat-label">
              Target: 75+ Average
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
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
          <label htmlFor="examType">
            <i className="fas fa-file-alt"></i>
            Exam Type
          </label>
          <select
            id="examType"
            name="examType"
            value={filters.examType}
            onChange={handleFilterChange}
            className="filter-select"
          >
            <option value="">All Types</option>
            <option value="quiz">Quiz</option>
            <option value="midterm">Midterm</option>
            <option value="final">Final</option>
            <option value="assignment">Assignment</option>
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
          <label>Sort By</label>
          <div className="sort-buttons">
            <button
              className={`sort-btn ${filters.sortBy === 'date' ? 'active' : ''}`}
              onClick={() => handleSortChange('date')}
            >
              Date {filters.sortBy === 'date' && (
                <i className={`fas fa-arrow-${filters.sortOrder === 'asc' ? 'up' : 'down'}`}></i>
              )}
            </button>
            <button
              className={`sort-btn ${filters.sortBy === 'score' ? 'active' : ''}`}
              onClick={() => handleSortChange('score')}
            >
              Score {filters.sortBy === 'score' && (
                <i className={`fas fa-arrow-${filters.sortOrder === 'asc' ? 'up' : 'down'}`}></i>
              )}
            </button>
            <button
              className={`sort-btn ${filters.sortBy === 'subject' ? 'active' : ''}`}
              onClick={() => handleSortChange('subject')}
            >
              Subject {filters.sortBy === 'subject' && (
                <i className={`fas fa-arrow-${filters.sortOrder === 'asc' ? 'up' : 'down'}`}></i>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="results-info">
        <p>
          Showing <strong>{filteredScores.length}</strong> of <strong>{scores.length}</strong> scores
        </p>
        {filters.subject || filters.examType || filters.weekNumber ? (
          <button
            className="clear-filters"
            onClick={() => setFilters({
              subject: '',
              examType: '',
              weekNumber: '',
              sortBy: 'date',
              sortOrder: 'desc'
            })}
          >
            <i className="fas fa-times"></i>
            Clear Filters
          </button>
        ) : null}
      </div>

      {/* Scores Table */}
      {filteredScores.length > 0 ? (
        <div className="scores-table-container">
          <table className="scores-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Exam Type</th>
                <th>Score</th>
                <th>Grade</th>
                <th>Date</th>
                <th>Week</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {filteredScores.map((score) => (
                <tr key={score.id} className="score-row">
                  <td>
                    <div className="subject-cell">
                      <div className="subject-icon">
                        <i className="fas fa-book"></i>
                      </div>
                      <div>
                        <strong>{score.subject}</strong>
                        {score.remarks && (
                          <small>{score.remarks}</small>
                        )}
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className={`exam-type ${score.examType}`}>
                      {score.examType}
                    </span>
                  </td>
                  <td>
                    <div className="score-cell">
                      <span className="score-value" style={{ color: getGradeColor(score.score) }}>
                        {score.score}
                      </span>
                      <span className="score-max">/{score.maxScore || 100}</span>
                      <div 
                        className="score-bar"
                        style={{ 
                          width: `${(score.score / (score.maxScore || 100)) * 100}%`,
                          backgroundColor: getGradeColor(score.score)
                        }}
                      ></div>
                    </div>
                  </td>
                  <td>
                    <div 
                      className="grade-badge"
                      style={{ 
                        backgroundColor: getGradeColor(score.score),
                        color: 'white'
                      }}
                    >
                      {getGradeLabel(score.score)}
                    </div>
                  </td>
                  <td>
                    <div className="date-cell">
                      <i className="fas fa-calendar"></i>
                      {new Date(score.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric'
                      })}
                    </div>
                  </td>
                  <td>
                    <span className="week-badge">
                      Week {score.weekNumber}
                    </span>
                  </td>
                  <td>
                    <div className={`status ${score.score >= 60 ? 'pass' : 'fail'}`}>
                      <i className={`fas fa-${score.score >= 60 ? 'check' : 'times'}-circle`}></i>
                      {score.score >= 60 ? 'Pass' : 'Fail'}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <div className="empty-icon">
            <i className="fas fa-chart-line"></i>
          </div>
          <h3>No Scores Found</h3>
          <p>
            {scores.length === 0 
              ? "You haven't taken any tests yet. Scores will appear here once they're recorded."
              : "No scores match your current filters. Try adjusting your search criteria."}
          </p>
          {scores.length > 0 && (
            <button
              className="btn btn-primary"
              onClick={() => setFilters({
                subject: '',
                examType: '',
                weekNumber: '',
                sortBy: 'date',
                sortOrder: 'desc'
              })}
            >
              <i className="fas fa-redo"></i>
              Reset Filters
            </button>
          )}
        </div>
      )}

      {/* Performance Summary */}
      {filteredScores.length > 0 && (
        <div className="performance-summary">
          <h3>
            <i className="fas fa-chart-pie"></i>
            Performance Summary
          </h3>
          <div className="summary-grid">
            <div className="summary-card">
              <h4>Subject Breakdown</h4>
              <div className="subject-breakdown">
                {Object.entries(
                  filteredScores.reduce((acc, score) => {
                    if (!acc[score.subject]) {
                      acc[score.subject] = { total: 0, count: 0 };
                    }
                    acc[score.subject].total += score.score;
                    acc[score.subject].count += 1;
                    return acc;
                  }, {})
                ).map(([subject, data]) => (
                  <div key={subject} className="subject-item">
                    <div className="subject-name">{subject}</div>
                    <div className="subject-stats">
                      <span className="subject-average">
                        Avg: {(data.total / data.count).toFixed(1)}
                      </span>
                      <span className="subject-count">
                        {data.count} test{data.count !== 1 ? 's' : ''}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="summary-card">
              <h4>Grade Distribution</h4>
              <div className="grade-distribution">
                {['A', 'B', 'C', 'D', 'F'].map(grade => {
                  const count = filteredScores.filter(score => 
                    getGradeLabel(score.score) === grade
                  ).length;
                  const percentage = (count / filteredScores.length) * 100;
                  
                  return (
                    <div key={grade} className="grade-item">
                      <div className="grade-header">
                        <span className="grade-letter">{grade}</span>
                        <span className="grade-count">{count}</span>
                      </div>
                      <div className="grade-bar-container">
                        <div 
                          className="grade-bar"
                          style={{ 
                            width: `${percentage}%`,
                            backgroundColor: getGradeColor(
                              grade === 'A' ? 95 :
                              grade === 'B' ? 85 :
                              grade === 'C' ? 75 :
                              grade === 'D' ? 65 : 55
                            )
                          }}
                        ></div>
                      </div>
                      <span className="grade-percentage">
                        {percentage.toFixed(1)}%
                      </span>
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

export default Scores;