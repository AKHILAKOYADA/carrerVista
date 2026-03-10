import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { isDarkMode, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/" className="navbar-brand">
            CareerVista
          </Link>
          <div className="navbar-menu">
            <button onClick={toggleTheme} className="theme-toggle" title="Toggle Dark/Light Mode">
              {isDarkMode ? '🌞' : '🌙'}
            </button>
            {user ? (
              <>
                <Link to="/dashboard" className="nav-link">
                  Dashboard
                </Link>
                {user.role === 'admin' ? (
                  <>
                    <Link to="/jobs" className="nav-link">
                      Manage Jobs
                    </Link>
                    <Link to="/students" className="nav-link">
                      Students
                    </Link>
                    <Link to="/analytics" className="nav-link">
                      Analytics
                    </Link>
                    <Link to="/companies" className="nav-link">
                      Companies
                    </Link>
                  </>
                ) : user.role === 'recruiter' ? (
                  <>
                    <Link to="/recruiter" className="nav-link">
                      Recruiter Dashboard
                    </Link>
                    <Link to="/jobs" className="nav-link">
                      Jobs
                    </Link>
                    <Link to="/jobs/create" className="nav-link">
                      Post Job
                    </Link>
                  </>
                ) : (
                  <>
                    <Link to="/student" className="nav-link">
                      Student Portal
                    </Link>
                    <Link to="/jobs" className="nav-link">
                      Jobs
                    </Link>
                    <Link to="/tests" className="nav-link">
                      Tests
                    </Link>
                  </>
                )}
                {user.role !== 'admin' && (
                  <Link to="/profile" className="nav-link">
                    Profile
                  </Link>
                )}
                <span className="nav-user">Welcome, {user.name}</span>
                <button onClick={handleLogout} className="btn btn-secondary btn-sm">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link">
                  Login
                </Link>
                <Link to="/register" className="nav-link">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

