import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import PerformanceChart from '../common/PerformanceChart';
import { motion } from 'framer-motion';
import './StudentDashboard.css';

const StudentDashboard = () => {
  const { user } = useAuth();
  const [student, setStudent] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [predicting, setPredicting] = useState(false);

  useEffect(() => {
    fetchStudentAndApplications();
  }, [user]);

  const fetchStudentAndApplications = async () => {
    try {
      const [studentRes, appsRes] = await Promise.all([
        api.get(`/students/${user.id}`),
        api.get(`/students/${user.id}/applications`)
      ]);
      setStudent(studentRes.data);
      setApplications(appsRes.data);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getPerformanceScores = () => {
    if (!applications || applications.length === 0) {
      return {
        resume: 60,
        aptitude: student?.aptitudeScore || 0,
        interview: 50,
        technical: Math.round(student?.placementProbability) || 40,
        softSkills: 65
      };
    }

    let totalResume = 0;
    let totalInterview = 0;
    let count = 0;

    applications.forEach(job => {
      const app = job.applications.find(a =>
        (a.studentId === user.id || a.studentId._id === user.id) && a.scores
      );
      if (app && app.scores) {
        totalResume += app.scores.resumeScore || 0;
        totalInterview += app.scores.interviewScore || 0;
        count++;
      }
    });

    return {
      resume: count > 0 ? Math.round(totalResume / count) : 70,
      aptitude: student?.aptitudeScore || 0,
      interview: count > 0 ? Math.round(totalInterview / count) : 60,
      technical: Math.round(student?.placementProbability) || 50,
      softSkills: 75
    };
  };

  const handlePredict = async () => {
    setPredicting(true);
    try {
      const res = await api.post(`/students/${user.id}/predict`);
      // Refresh student data
      const studentRes = await api.get(`/students/${user.id}`);
      setStudent(studentRes.data);
      toast.success(`Placement Probability: ${res.data.probability.toFixed(2)}%`);
    } catch (error) {
      toast.error('Failed to generate prediction');
    } finally {
      setPredicting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <motion.div
      className="container"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="student-dashboard">
        <h1>Student Dashboard</h1>
        {student && (
          <div className="dashboard-content">
            <div className="info-card">
              <h2>Profile Information</h2>
              <div className="info-grid">
                <div className="info-item">
                  <label>Name:</label>
                  <span>{student.name}</span>
                </div>
                <div className="info-item">
                  <label>Student ID:</label>
                  <span>{student.studentId}</span>
                </div>
                <div className="info-item">
                  <label>Department:</label>
                  <span>{student.department}</span>
                </div>
                <div className="info-item">
                  <label>Year:</label>
                  <span>{student.year}</span>
                </div>
                <div className="info-item">
                  <label>CGPA:</label>
                  <span>{student.cgpa}</span>
                </div>
                <div className="info-item">
                  <label>Aptitude Score:</label>
                  <span>{student.aptitudeScore || 0}%</span>
                </div>
                <div className="info-item">
                  <label>Skills:</label>
                  <span>{student.skills.join(', ') || 'None'}</span>
                </div>
                <div className="info-item">
                  <label>Resume:</label>
                  <span>{student.resume ? 'Uploaded' : 'Not uploaded'}</span>
                </div>
              </div>
            </div>

            <div className="probability-card">
              <h2>Placement Probability</h2>
              {student.placementProbability > 0 ? (
                <div className="probability-display">
                  <div className="probability-circle">
                    <span className="probability-value">{student.placementProbability.toFixed(1)}%</span>
                  </div>
                  <p>Based on your profile and performance</p>
                  <button onClick={handlePredict} className="btn btn-primary" disabled={predicting}>
                    {predicting ? 'Predicting...' : 'Refresh Prediction'}
                  </button>
                </div>
              ) : (
                <div className="probability-display">
                  <p>Generate your placement probability score</p>
                  <button onClick={handlePredict} className="btn btn-primary" disabled={predicting}>
                    {predicting ? 'Predicting...' : 'Generate Prediction'}
                  </button>
                </div>
              )}
            </div>

            <motion.div
              className="performance-chart-card"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <h2>Skill Analysis</h2>
              <PerformanceChart
                scores={getPerformanceScores()}
              />
              <p className="chart-hint">Based on your recent assessments and profile data.</p>
            </motion.div>

            <div className="resume-builder-card">
              <h2>ATS Resume Builder</h2>
              <p>Don't have a professional resume? Use our AI-friendly builder to create one in minutes.</p>
              <Link to="/resume-builder" className="btn btn-primary">Start Building</Link>
            </div>

            <div className="stats-card">
              <h2>Application Statistics</h2>
              <div className="stats-grid">
                <div className="stat-item">
                  <span className="stat-value">{student.applications.length}</span>
                  <span className="stat-label">Total Applications</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">
                    {student.applications.filter((app) => app.status === 'pending').length}
                  </span>
                  <span className="stat-label">Pending</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">
                    {student.applications.filter((app) => app.status === 'shortlisted').length}
                  </span>
                  <span className="stat-label">Shortlisted</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">
                    {student.applications.filter((app) => app.status === 'selected').length}
                  </span>
                  <span className="stat-label">Selected</span>
                </div>
              </div>
            </div>

            {applications.length > 0 && (
              <div className="applications-section">
                <h2>My Applications</h2>
                <div className="table-responsive">
                  <table className="applications-table">
                    <thead>
                      <tr>
                        <th>Job Title</th>
                        <th>Company</th>
                        <th>Applied Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {applications.map((job) => {
                        const app = job.applications.find(a =>
                          a.studentId === user.id || a.studentId._id === user.id
                        );
                        return (
                          <tr key={job._id}>
                            <td>{job.title}</td>
                            <td>{job.companyId?.name || 'Unknown'}</td>
                            <td>{new Date(app?.appliedAt || job.createdAt).toLocaleDateString()}</td>
                            <td>
                              <span className={`status-badge ${app?.status}`}>
                                {app?.status || 'Pending'}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        )}
      </div>
    </motion.div>
  );
};

export default StudentDashboard;
