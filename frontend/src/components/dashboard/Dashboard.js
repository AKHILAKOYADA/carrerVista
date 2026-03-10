import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { Link } from 'react-router-dom';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();

  if (user?.role === 'admin') {
    return <AdminDashboardRedirect />;
  }

  if (user?.role === 'recruiter') {
    return <RecruiterDashboardRedirect />;
  }

  return (
    <div className="container">
      <div className="dashboard">
        <h1>Welcome, {user?.name}!</h1>
        <div className="dashboard-grid">
          <Link to="/student" className="dashboard-card">
            <h3>Student Portal</h3>
            <p>View your profile, resume, and placement probability</p>
          </Link>
          <Link to="/jobs" className="dashboard-card">
            <h3>Browse Jobs</h3>
            <p>Find and apply to available job opportunities</p>
          </Link>
          <Link to="/tests" className="dashboard-card">
            <h3>Take Tests</h3>
            <p>Complete aptitude tests to improve your score</p>
          </Link>
          <Link to="/profile" className="dashboard-card">
            <h3>Update Profile</h3>
            <p>Manage your profile information and upload resume</p>
          </Link>
        </div>
      </div>
    </div>
  );
};

const AdminDashboardRedirect = () => {
  window.location.href = '/admin';
  return null;
};

const RecruiterDashboardRedirect = () => {
  window.location.href = '/recruiter';
  return null;
};

export default Dashboard;

