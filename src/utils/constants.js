export const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

export const ROLES = {
  ADMIN: 'admin',
  STUDENT: 'student'
};

export const EXAM_TYPES = [
  { value: 'quiz', label: 'Quiz' },
  { value: 'midterm', label: 'Midterm Exam' },
  { value: 'final', label: 'Final Exam' },
  { value: 'assignment', label: 'Assignment' }
];

export const ATTENDANCE_STATUS = [
  { value: 'present', label: 'Present', color: '#4caf50' },
  { value: 'absent', label: 'Absent', color: '#f44336' },
  { value: 'late', label: 'Late', color: '#ff9800' },
  { value: 'excused', label: 'Excused', color: '#2196f3' }
];

export const PERFORMANCE_LEVELS = {
  excellent: { min: 85, color: '#4caf50', label: 'Excellent' },
  good: { min: 70, max: 84, color: '#2196f3', label: 'Good' },
  average: { min: 60, max: 69, color: '#ff9800', label: 'Average' },
  needs_improvement: { max: 59, color: '#f44336', label: 'Needs Improvement' }
};

export const DEPARTMENTS = [
  'Computer Science',
  'Information Technology',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Physics',
  'Mathematics',
  'Chemistry',
  'Biology',
  'Business Administration'
];

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8];

// Chart colors
export const CHART_COLORS = {
  primary: '#1976d2',
  secondary: '#dc004e',
  success: '#4caf50',
  warning: '#ff9800',
  error: '#f44336',
  info: '#2196f3'
};

// Demo credentials
export const DEMO_CREDENTIALS = {
  admin: {
    email: 'admin@example.com',
    password: 'admin123'
  },
  student: {
    email: 'student@example.com',
    password: 'password123'
  }
};