import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import './Jobs.css';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const { user } = useAuth();

  useEffect(() => {
    fetchJobs();
  }, [filter]);

  const fetchJobs = async () => {
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const res = await api.get('/jobs', { params });
      setJobs(res.data);
    } catch (error) {
      toast.error('Failed to fetch jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;
    try {
      await api.delete(`/jobs/${id}`);
      toast.success('Job deleted successfully');
      setJobs(jobs.filter(job => job._id !== id));
    } catch (error) {
      toast.error('Failed to delete job');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <motion.div
      className="container"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <div className="jobs">
        <div className="jobs-header-actions">
          <h1>Available Jobs</h1>
          {user && user.role === 'admin' && (
            <Link to="/jobs/create" className="btn btn-primary">
              + Post New Job
            </Link>
          )}
        </div>
        <div className="jobs-filter">
          <button
            className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Jobs
          </button>
          <button
            className={`filter-btn ${filter === 'active' ? 'active' : ''}`}
            onClick={() => setFilter('active')}
          >
            Active
          </button>
        </div>
        <div className="jobs-grid">
          {jobs.length === 0 ? (
            <p className="no-jobs">No jobs available</p>
          ) : (
            <AnimatePresence>
              {jobs.map((job, index) => (
                <motion.div
                  key={job._id}
                  className="job-card"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link to={`/jobs/${job._id}`} className="job-card-link">
                    <div className="job-header">
                      <h3>{job.title}</h3>
                      <span className={`job-status ${job.status}`}>{job.status}</span>
                    </div>
                    <div className="job-company">
                      <strong>{job.companyId?.name || 'Unknown Company'}</strong>
                    </div>
                    <div className="job-details">
                      <span>📍 {job.location || 'Not specified'}</span>
                      <span>💰 {job.salary?.min ? `₹${job.salary.min} - ₹${job.salary.max}` : 'Not disclosed'}</span>
                      <span>📅 Deadline: {new Date(job.deadline).toLocaleDateString()}</span>
                    </div>
                    <div className="job-applications">
                      {job.applications?.length || 0} applications
                    </div>
                  </Link>
                  {user && user.role === 'admin' && (
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleDelete(job._id);
                      }}
                      className="btn btn-sm btn-danger delete-job-btn"
                    >
                      Delete
                    </button>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Jobs;
