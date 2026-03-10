import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalCompanies: 0,
    totalJobs: 0,
    activeJobs: 0,
    placedStudents: 0,
    totalApplications: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await api.get('/analytics/overview');
      setStats(res.data);
    } catch (error) {
      toast.error('Failed to fetch statistics');
    } finally {
      setLoading(false);
    }
  };

  const [testPrompt, setTestPrompt] = useState('');
  const [generating, setGenerating] = useState(false);

  const handleGenerateTest = async (e) => {
    e.preventDefault();
    if (!testPrompt.trim()) return;

    setGenerating(true);
    try {
      const res = await api.post('/tests/generate', { prompt: testPrompt });
      toast.success(`Test "${res.data.title}" generated successfully!`);
      setTestPrompt('');
      fetchStats(); // Update stats if they includes tests count (ours doesn't yet but good practice)
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate test');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="admin-dashboard">
        <h1>Admin Dashboard</h1>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <h3>Total Students</h3>
              <p className="stat-value">{stats.totalStudents}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🏢</div>
            <div className="stat-content">
              <h3>Total Companies</h3>
              <p className="stat-value">{stats.totalCompanies}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">💼</div>
            <div className="stat-content">
              <h3>Total Jobs</h3>
              <p className="stat-value">{stats.totalJobs}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>Active Jobs</h3>
              <p className="stat-value">{stats.activeJobs}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🎓</div>
            <div className="stat-content">
              <h3>Placed Students</h3>
              <p className="stat-value">{stats.placedStudents}</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">📝</div>
            <div className="stat-content">
              <h3>Total Applications</h3>
              <p className="stat-value">{stats.totalApplications}</p>
            </div>
          </div>
        </div>

        <div className="dashboard-main-grid">
          <div className="admin-actions">
            <Link to="/analytics" className="action-card">
              <h3>Analytics</h3>
              <p>View detailed analytics and reports</p>
            </Link>
            <Link to="/companies" className="action-card">
              <h3>Manage Companies</h3>
              <p>Add, edit, or remove companies</p>
            </Link>
            <Link to="/jobs" className="action-card">
              <h3>Manage Jobs</h3>
              <p>View and manage all job postings</p>
            </Link>
            <Link to="/jobs/create" className="action-card">
              <h3>Post New Job</h3>
              <p>Create a new job opening</p>
            </Link>
            <Link to="/tests" className="action-card">
              <h3>Manage Tests</h3>
              <p>Create and manage aptitude tests</p>
            </Link>
            <Link to="/students" className="action-card">
              <h3>Manage Students</h3>
              <p>View and search student profiles</p>
            </Link>
          </div>

          <div className="ai-builder-card">
            <div className="ai-header">
              <span className="ai-icon">✨</span>
              <h3>AI Test Builder</h3>
            </div>
            <p>Generate a full aptitude test instantly by specifying topics.</p>
            <form onSubmit={handleGenerateTest}>
              <textarea
                value={testPrompt}
                onChange={(e) => setTestPrompt(e.target.value)}
                placeholder="e.g. Calculus, SQL Joins, React Hooks, Logical Reasoning..."
                rows="4"
                disabled={generating}
              />
              <button
                type="submit"
                className={`btn btn-primary btn-block ${generating ? 'shimmer' : ''}`}
                disabled={generating || !testPrompt.trim()}
              >
                {generating ? 'AI is composing questions...' : 'Magic Generate'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

