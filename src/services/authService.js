import api from './api';

// Mock data for demo
const mockUsers = {
  'admin@example.com': {
    password: 'admin123',
    user: {
      id: 1,
      name: 'Admin User',
      email: 'admin@example.com',
      role: 'admin',
      studentId: 'ADMIN001',
      department: 'Administration'
    }
  },
  'student@example.com': {
    password: 'password123',
    user: {
      id: 2,
      name: 'John Doe',
      email: 'student@example.com',
      role: 'student',
      studentId: 'STU2023001',
      department: 'Computer Science',
      semester: 3
    }
  }
};

export const authService = {
  async login(email, password) {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const user = mockUsers[email];
      
      if (!user || user.password !== password) {
        throw new Error('Invalid email or password');
      }
      
      return {
        success: true,
        token: 'demo-jwt-token',
        user: user.user
      };
    } catch (error) {
      throw error;
    }
  },

  async register(userData) {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const newUser = {
        id: Date.now(),
        ...userData,
        role: 'student'
      };
      
      return {
        success: true,
        token: 'demo-jwt-token',
        user: newUser
      };
    } catch (error) {
      throw error;
    }
  },

  async getMe() {
    try {
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const user = JSON.parse(localStorage.getItem('user'));
      
      if (!user) {
        throw new Error('User not found');
      }
      
      return user;
    } catch (error) {
      throw error;
    }
  },

  logout() {
    // Clear localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    return Promise.resolve();
  }
};