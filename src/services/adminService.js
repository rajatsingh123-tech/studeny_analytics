// Mock data for admin services
const mockStudents = [
  { id: 1, name: 'John Doe', email: 'john@example.com', studentId: 'STU2023001', department: 'Computer Science', semester: 3 },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', studentId: 'STU2023002', department: 'Physics', semester: 2 },
  { id: 3, name: 'Bob Johnson', email: 'bob@example.com', studentId: 'STU2023003', department: 'Mathematics', semester: 4 },
  { id: 4, name: 'Alice Brown', email: 'alice@example.com', studentId: 'STU2023004', department: 'Computer Science', semester: 3 },
  { id: 5, name: 'Charlie Wilson', email: 'charlie@example.com', studentId: 'STU2023005', department: 'Physics', semester: 2 }
];

const mockSubjects = ['Mathematics', 'Physics', 'Computer Science', 'Chemistry', 'Biology'];
const mockExamTypes = ['quiz', 'midterm', 'final', 'assignment'];
const mockStatuses = ['present', 'absent', 'late', 'excused'];

export const adminService = {
  async getAllStudents() {
    await new Promise(resolve => setTimeout(resolve, 800));
    return {
      success: true,
      count: mockStudents.length,
      data: mockStudents
    };
  },

  async updateScore(scoreData) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate success response
    return {
      success: true,
      data: {
        id: Date.now(),
        ...scoreData,
        date: new Date().toISOString().split('T')[0],
        weekNumber: Math.ceil(new Date().getDate() / 7)
      },
      message: 'Score updated successfully'
    };
  },

  async updateAttendance(attendanceData) {
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simulate success response
    return {
      success: true,
      data: {
        id: Date.now(),
        ...attendanceData,
        recordedBy: 'Admin User'
      },
      message: 'Attendance recorded successfully'
    };
  },

  async generateWeeklyReport(reportData) {
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Simulate success response
    return {
      success: true,
      data: {
        id: Date.now(),
        ...reportData,
        generatedAt: new Date().toISOString(),
        generatedBy: 'Admin User',
        attendanceSummary: {
          totalClasses: 10,
          attended: 8,
          attendancePercentage: 80
        },
        scoreSummary: {
          averageScore: 85,
          subjects: [
            { subject: 'Mathematics', averageScore: 87, testsCount: 3 },
            { subject: 'Physics', averageScore: 82, testsCount: 2 },
            { subject: 'Computer Science', averageScore: 86, testsCount: 2 }
          ]
        },
        overallPerformance: 'good'
      },
      message: 'Weekly report generated successfully'
    };
  },

  async getDashboardStats() {
    await new Promise(resolve => setTimeout(resolve, 800));
    
    return {
      success: true,
      data: {
        counts: {
          totalStudents: mockStudents.length,
          totalScores: 125,
          totalAttendance: 480,
          totalReports: 32
        },
        recentActivities: {
          scores: [
            { id: 1, student: { name: 'John Doe', studentId: 'STU2023001' }, subject: 'Mathematics', examType: 'quiz', score: 85, date: '2024-01-15' },
            { id: 2, student: { name: 'Jane Smith', studentId: 'STU2023002' }, subject: 'Physics', examType: 'midterm', score: 78, date: '2024-01-14' }
          ],
          attendance: [
            { id: 1, student: { name: 'Bob Johnson', studentId: 'STU2023003' }, subject: 'Computer Science', status: 'present', date: '2024-01-15' },
            { id: 2, student: { name: 'Alice Brown', studentId: 'STU2023004' }, subject: 'Mathematics', status: 'absent', date: '2024-01-14' }
          ]
        },
        weeklyStats: {
          scores: [
            { _id: 'Mathematics', averageScore: 85.5, count: 25 },
            { _id: 'Physics', averageScore: 78.2, count: 20 },
            { _id: 'Computer Science', averageScore: 88.7, count: 22 }
          ],
          attendance: [
            { _id: 'present', count: 85 },
            { _id: 'absent', count: 10 },
            { _id: 'late', count: 5 }
          ]
        }
      }
    };
  },

  // Utility methods for form data
  getSubjects() {
    return mockSubjects;
  },

  getExamTypes() {
    return mockExamTypes;
  },

  getStatuses() {
    return mockStatuses;
  }
};