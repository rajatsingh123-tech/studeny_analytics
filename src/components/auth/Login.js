import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { DEMO_CREDENTIALS } from '../../utils/constants';
import './Login.css';

const Login = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    studentId: '',
    department: 'Computer Science',
    semester: 3
  });
  const [showPassword, setShowPassword] = useState(false);
  const { login, register, loading, error } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleTabChange = (tabIndex) => {
    setActiveTab(tabIndex);
    setFormData({
      email: '',
      password: '',
      name: '',
      studentId: '',
      department: 'Computer Science',
      semester: 3
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    const result = await login(formData.email, formData.password);
    if (result.success) {
      navigate(result.user.role === 'admin' ? '/admin' : '/student');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    const result = await register(formData);
    if (result.success) {
      navigate('/student');
    }
  };

  const fillDemoCredentials = (type) => {
    if (type === 'student') {
      setFormData({
        ...formData,
        email: DEMO_CREDENTIALS.student.email,
        password: DEMO_CREDENTIALS.student.password
      });
    } else if (type === 'admin') {
      setFormData({
        ...formData,
        email: DEMO_CREDENTIALS.admin.email,
        password: DEMO_CREDENTIALS.admin.password
      });
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <i className="fas fa-graduation-cap"></i>
            <h1>Student Analytics</h1>
          </div>
          <p className="login-subtitle">Track Performance • Monitor Attendance • Generate Reports</p>
        </div>

        {error && (
          <div className="alert alert-error">
            <i className="fas fa-exclamation-circle"></i>
            <span>{error}</span>
          </div>
        )}

        <div className="tabs">
          <button 
            className={`tab ${activeTab === 0 ? 'active' : ''}`}
            onClick={() => handleTabChange(0)}
          >
            <i className="fas fa-user-graduate"></i>
            Student Login
          </button>
          <button 
            className={`tab ${activeTab === 1 ? 'active' : ''}`}
            onClick={() => handleTabChange(1)}
          >
            <i className="fas fa-user-shield"></i>
            Admin Login
          </button>
          <button 
            className={`tab ${activeTab === 2 ? 'active' : ''}`}
            onClick={() => handleTabChange(2)}
          >
            <i className="fas fa-user-plus"></i>
            Register
          </button>
        </div>

        {(activeTab === 0 || activeTab === 1) ? (
          <form onSubmit={handleLogin} className="login-form">
            <div className="form-group">
              <label htmlFor="email">
                <i className="fas fa-envelope"></i> Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">
                <i className="fas fa-lock"></i> Password
              </label>
              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="form-control"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                </button>
              </div>
            </div>

            <div className="demo-credentials">
              <p className="demo-title">Demo Credentials:</p>
              <div className="demo-buttons">
                <button 
                  type="button" 
                  className="demo-btn student"
                  onClick={() => fillDemoCredentials('student')}
                >
                  <i className="fas fa-user-graduate"></i>
                  Fill Student Credentials
                </button>
                <button 
                  type="button" 
                  className="demo-btn admin"
                  onClick={() => fillDemoCredentials('admin')}
                >
                  <i className="fas fa-user-shield"></i>
                  Fill Admin Credentials
                </button>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary login-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Signing In...
                </>
              ) : (
                <>
                  <i className="fas fa-sign-in-alt"></i>
                  Sign In as {activeTab === 0 ? 'Student' : 'Admin'}
                </>
              )}
            </button>

            <div className="form-footer">
              <Link to="/forgot-password" className="forgot-password">
                <i className="fas fa-question-circle"></i>
                Forgot Password?
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleRegister} className="login-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">
                  <i className="fas fa-user"></i> Full Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  className="form-control"
                />
              </div>

              <div className="form-group">
                <label htmlFor="studentId">
                  <i className="fas fa-id-card"></i> Student ID
                </label>
                <input
                  type="text"
                  id="studentId"
                  name="studentId"
                  value={formData.studentId}
                  onChange={handleChange}
                  placeholder="Enter student ID"
                  required
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="email">
                <i className="fas fa-envelope"></i> Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                required
                className="form-control"
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">
                <i className="fas fa-lock"></i> Password
              </label>
              <div className="password-input">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  required
                  className="form-control"
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  <i className={`fas fa-eye${showPassword ? '-slash' : ''}`}></i>
                </button>
              </div>
              <small className="password-hint">
                Password must be at least 6 characters long
              </small>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="department">
                  <i className="fas fa-building"></i> Department
                </label>
                <select
                  id="department"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  className="form-control"
                  required
                >
                  <option value="">Select Department</option>
                  <option value="Computer Science">Computer Science</option>
                  <option value="Information Technology">Information Technology</option>
                  <option value="Electrical Engineering">Electrical Engineering</option>
                  <option value="Mechanical Engineering">Mechanical Engineering</option>
                  <option value="Physics">Physics</option>
                  <option value="Mathematics">Mathematics</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="semester">
                  <i className="fas fa-calendar-alt"></i> Semester
                </label>
                <select
                  id="semester"
                  name="semester"
                  value={formData.semester}
                  onChange={handleChange}
                  className="form-control"
                  required
                >
                  <option value="">Select Semester</option>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                    <option key={sem} value={sem}>Semester {sem}</option>
                  ))}
                </select>
              </div>
            </div>

            <button 
              type="submit" 
              className="btn btn-primary login-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i>
                  Creating Account...
                </>
              ) : (
                <>
                  <i className="fas fa-user-plus"></i>
                  Register as Student
                </>
              )}
            </button>

            <div className="terms-agreement">
              <input type="checkbox" id="terms" required />
              <label htmlFor="terms">
                I agree to the <Link to="/terms">Terms of Service</Link> and <Link to="/privacy">Privacy Policy</Link>
              </label>
            </div>
          </form>
        )}

        <div className="login-footer">
          <p className="system-info">
            <i className="fas fa-info-circle"></i>
            This is a demo system. Use provided credentials for testing.
          </p>
          <p className="contact-info">
            Need help? <Link to="/contact">Contact System Administrator</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;