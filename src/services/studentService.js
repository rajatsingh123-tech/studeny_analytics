// Mock data for student services
const mockScores = [
  { id: 1, subject: 'Mathematics', examType: 'quiz', score: 85, maxScore: 100, date: '2024-01-10', weekNumber: 2 },
  { id: 2, subject: 'Physics', examType: 'midterm', score: 78, maxScore: 100, date: '2024-01-15', weekNumber: 2 },
  { id: 3, subject: 'Computer Science', examType: 'assignment', score: 92, maxScore: 100, date: '2024-01-12', weekNumber: 2 },
  { id: 4, subject: 'Mathematics', examType: 'quiz', score: 88, maxScore: 100, date: '2024-01-03', weekNumber: 1 },
  { id: 5, subject: 'Physics', examType: 'quiz', score: 76, maxScore: 100, date: '2024-01-05', weekNumber: 1 }
];

const mockAttendance = [
  { id: 1, date: '2024-01-08', subject: 'Mathematics', status: 'present', weekNumber: 1 },
  { id: 2, date: '2024-01-08', subject: 'Physics', status: 'present', weekNumber: 1 },
  { id: 3, date: '2024-01-09', subject: 'Computer Science', status: 'present', weekNumber: 1 },
  { id: 4, date: '2024-01-10', subject: 'Mathematics', status: 'late', weekNumber: 1 },
  { id: 5, date: '2024-01-10', subject: 'Physics', status: 'present', weekNumber: 1 },
  { id: 6, date: '2024-01-15', subject: 'Mathematics', status: 'present', weekNumber: 2 },
  { id: 7, date: '2024-01-15', subject: 'Physics', status: 'absent', weekNumber: 2 },
  { id: 8, date: '2024-01-16', subject: 'Computer Science', status: 'present', weekNumber: 2 }
];

const mockReports = [
  { 
    id: 1, 
    weekNumber: 1, 
    year: 2024,
    startDate: '2024-01-01',
    endDate: '2024-01-07',
    attendanceSummary: {
      totalClasses: 10,
      attended: 9,
      attendancePercentage: 90
    },
    scoreSummary: {
      averageScore: 82,
      subjects: [
        { subject: 'Mathematics', averageScore: 85, testsCount: 2 },
        { subject: 'Physics', averageScore: 77, testsCount: 2 },
        { subject: 'Computer Science', averageScore: 88, testsCount: 1 }
      ]
    },
    overallPerformance: 'good',
    comments: 'Good performance overall. Need to improve in Physics.'
  },
  { 
    id: 2, 
    weekNumber: 2, 
    year: 2024,
    startDate: '2024-01-08',
    endDate: '2024-01-14',
    attendanceSummary: {
      totalClasses: 10,
      attended: 8,
      attendancePercentage: 80
    },
    scoreSummary: {
      averageScore: 85,
      subjects: [
        { subject: 'Mathematics', averageScore: 86.5, testsCount: 2 },
        { subject: 'Physics', averageScore: 79, testsCount: 2 },
        { subject: 'Computer Science', averageScore: 92, testsCount: 1 }
      ]
    },
    overallPerformance: 'good',
    comments: 'Improved scores in all subjects. Keep up the good work!'
  }
];

const mockPerformance = [
  { weekNumber: 1, averageScore: 82, attendanceRate: 90, totalTests: 5, totalClasses: 10 },
  { weekNumber: 2, averageScore: 85, attendanceRate: 80, totalTests: 5, totalClasses: 10 },
  { weekNumber: 3, averageScore: 87, attendanceRate: 85, totalTests: 4, totalClasses: 10 },
  { weekNumber: 4, averageScore: 84, attendanceRate: 88, totalTests: 6, totalClasses: 10 },
  { weekNumber: 5, averageScore: 89, attendanceRate: 92, totalTests: 5, totalClasses: 10 },
  { weekNumber: 6, averageScore: 86, attendanceRate: 85, totalTests: 5, totalClasses: 10 },
  { weekNumber: 7, averageScore: 88, attendanceRate: 90, totalTests: 6, totalClasses: 10 },
  { weekNumber: 8, averageScore: 90, attendanceRate: 95, totalTests: 5, totalClasses: 10 }
];

export const studentService = {
  async getScores() {
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      success: true,
      count: mockScores.length,
      data: mockScores
    };
  },

  async getAttendance(params = {}) {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    let filteredAttendance = [...mockAttendance];
    
    // Apply filters
    if (params.weekNumber) {
      filteredAttendance = filteredAttendance.filter(a => a.weekNumber === parseInt(params.weekNumber));
    }
    if (params.subject) {
      filteredAttendance = filteredAttendance.filter(a => a.subject === params.subject);
    }
    
    // Calculate statistics
    const totalClasses = filteredAttendance.length;
    const attended = filteredAttendance.filter(a => 
      a.status === 'present' || a.status === 'late'
    ).length;
    const attendancePercentage = totalClasses > 0 ? (attended / totalClasses) * 100 : 0;
    
    return {
      success: true,
      count: filteredAttendance.length,
      statistics: {
        totalClasses,
        attended,
        attendancePercentage: attendancePercentage.toFixed(2)
      },
      data: filteredAttendance
    };
  },

  async getReports(params = {}) {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    let filteredReports = [...mockReports];
    
    if (params.weekNumber) {
      filteredReports = filteredReports.filter(r => r.weekNumber === parseInt(params.weekNumber));
    }
    
    return {
      success: true,
      count: filteredReports.length,
      data: filteredReports
    };
  },

  async getPerformance(params = {}) {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    const weeks = params.weeks || 8;
    const data = mockPerformance.slice(-weeks);
    
    return {
      success: true,
      data: data
    };
  }
};