import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './RecruiterDashboard.css';

const RecruiterDashboard = () => {
    const { user } = useAuth();
    const [jobs, setJobs] = useState([]);
    const [stats, setStats] = useState({
        totalJobs: 0,
        activeJobs: 0,
        totalApplications: 0,
        shortlisted: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchRecruiterData();
    }, []);

    const fetchRecruiterData = async () => {
        try {
            setLoading(true);
            // Fetch jobs posted by this recruiter
            const res = await api.get('/jobs');
            const recruiterJobs = res.data.filter(job => job.postedBy === user.id || job.recruiterId === user.id);
            setJobs(recruiterJobs);

            // Simple stats calculation
            const active = recruiterJobs.filter(j => j.status === 'active').length;
            let totalApps = 0;
            let shortlisted = 0;

            recruiterJobs.forEach(job => {
                totalApps += job.applications?.length || 0;
                shortlisted += job.applications?.filter(a => a.status === 'shortlisted' || a.status === 'selected').length || 0;
            });

            setStats({
                totalJobs: recruiterJobs.length,
                activeJobs: active,
                totalApplications: totalApps,
                shortlisted: shortlisted
            });
        } catch (error) {
            console.error('Error fetching recruiter data:', error);
            toast.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="loading-container">Loading Dashboard...</div>;

    return (
        <div className="recruiter-dashboard container">
            <div className="dashboard-header">
                <h1>Recruiter Dashboard</h1>
                <div className="header-actions">
                    <Link to="/jobs/create" className="btn btn-primary">Post New Job</Link>
                </div>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <h3>Total Jobs</h3>
                    <p className="stat-number">{stats.totalJobs}</p>
                </div>
                <div className="stat-card">
                    <h3>Active Jobs</h3>
                    <p className="stat-number orange">{stats.activeJobs}</p>
                </div>
                <div className="stat-card">
                    <h3>Total Applications</h3>
                    <p className="stat-number">{stats.totalApplications}</p>
                </div>
                <div className="stat-card">
                    <h3>Shortlisted</h3>
                    <p className="stat-number green">{stats.shortlisted}</p>
                </div>
            </div>

            <div className="dashboard-content">
                <div className="jobs-section">
                    <h2>Recent Job Postings</h2>
                    {jobs.length === 0 ? (
                        <div className="empty-state">
                            <p>You haven't posted any jobs yet.</p>
                            <Link to="/jobs/create" className="btn btn-outline-primary">Post your first job</Link>
                        </div>
                    ) : (
                        <div className="jobs-list">
                            {jobs.slice(0, 5).map(job => (
                                <div key={job._id} className="recruiter-job-card">
                                    <div className="job-info">
                                        <h3>{job.title}</h3>
                                        <p className="job-meta">
                                            Posted on: {new Date(job.postedAt).toLocaleDateString()} |
                                            Status: <span className={`status-badge ${job.status}`}>{job.status}</span>
                                        </p>
                                    </div>
                                    <div className="job-stats">
                                        <span><strong>{job.applications?.length || 0}</strong> Applications</span>
                                    </div>
                                    <div className="job-actions">
                                        <Link to={`/jobs/${job._id}`} className="btn btn-sm btn-outline-white">View Details</Link>
                                        <Link to={`/jobs/${job._id}/applications`} className="btn btn-sm btn-primary">Manage Candidates</Link>
                                    </div>
                                </div>
                            ))}
                            {jobs.length > 5 && (
                                <div className="view-all">
                                    <Link to="/jobs">View all job postings →</Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="quick-actions-section">
                    <h2>Quick Actions</h2>
                    <div className="actions-grid">
                        <Link to="/jobs/create" className="action-btn-link">
                            <div className="action-btn">
                                <span className="icon">➕</span>
                                <span>Post New Job</span>
                            </div>
                        </Link>
                        <Link to="/recruiter/scores" className="action-btn-link">
                            <div className="action-btn">
                                <span className="icon">📊</span>
                                <span>Student Scores</span>
                            </div>
                        </Link>
                        <button className="action-btn" onClick={() => toast.info('Scheduling module coming soon!')}>
                            <span className="icon">🗓️</span>
                            <span>Schedule Interview</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default RecruiterDashboard;
