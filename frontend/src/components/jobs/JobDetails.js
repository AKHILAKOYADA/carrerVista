import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import './JobDetails.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend
);

const JobDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const res = await api.get(`/jobs/${id}`);
      setJob(res.data);
    } catch (error) {
      toast.error('Failed to fetch job details');
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    setApplying(true);
    try {
      await api.post(`/jobs/${id}/apply`);
      toast.success('Application submitted successfully!');
      fetchJob(); // Refresh job data
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  const hasApplied = () => {
    if (!job || !user) return false;
    return job.applications?.some((app) => {
      const appStudentId = app.studentId?._id || app.studentId;
      return appStudentId === user.id || appStudentId === user._id;
    });
  };

  const getApplicationStatus = () => {
    if (!job || !user) return null;
    const application = job.applications?.find((app) => {
      const appStudentId = app.studentId?._id || app.studentId;
      return appStudentId === user.id || appStudentId === user._id;
    });
    return application?.status;
  };

  const getApplicationScores = () => {
    if (!job || !user) return null;
    const application = job.applications?.find((app) => {
      const appStudentId = app.studentId?._id || app.studentId;
      return appStudentId === user.id || appStudentId === user._id;
    });
    return application?.scores;
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!job) {
    return <div className="error">Job not found</div>;
  }

  const applied = hasApplied();
  const applicationStatus = getApplicationStatus();
  const applicationScores = getApplicationScores();

  return (
    <div className="container">
      <div className="job-details">
        <div className="job-details-content">
          <div className="job-main">
            <button onClick={() => navigate('/jobs')} className="btn btn-secondary back-btn">
              ← Back to Jobs
            </button>
            <div className="job-title-section">
              <h1>{job.title}</h1>
              <span className={`job-status ${job.status}`}>{job.status}</span>
            </div>
            <div className="job-company-info">
              <h2>{job.companyId?.name}</h2>
              <p>{job.companyId?.description}</p>
            </div>
            <div className="job-meta">
              <div className="meta-item">
                <strong>Location:</strong> {job.location || 'Not specified'}
              </div>
              <div className="meta-item">
                <strong>Job Type:</strong> {job.jobType}
              </div>
              <div className="meta-item">
                <strong>Salary:</strong>{' '}
                {job.salary?.min
                  ? `₹${job.salary.min} - ₹${job.salary.max} ${job.salary.currency || ''}`
                  : 'Not disclosed'}
              </div>
              <div className="meta-item">
                <strong>Deadline:</strong> {new Date(job.deadline).toLocaleDateString()}
              </div>
            </div>
            <div className="job-description">
              <h3>Job Description</h3>
              <p>{job.description}</p>
            </div>
            <div className="job-requirements">
              <h3>Requirements</h3>
              <ul>
                {job.requirements?.minCGPA && (
                  <li>Minimum CGPA: {job.requirements.minCGPA}</li>
                )}
                {job.requirements?.minAptitudeScore && (
                  <li>Minimum Aptitude Score: {job.requirements.minAptitudeScore}%</li>
                )}
                {job.requirements?.requiredSkills?.length > 0 && (
                  <li>
                    Required Skills: {job.requirements.requiredSkills.join(', ')}
                  </li>
                )}
                {job.requirements?.eligibleDepartments?.length > 0 && (
                  <li>
                    Eligible Departments: {job.requirements.eligibleDepartments.join(', ')}
                  </li>
                )}
              </ul>
            </div>
          </div>
          <div className="job-sidebar">
            {user.role !== 'admin' && (
              <div className="apply-section">
                {applied ? (
                  <div className="application-status">
                    <h3>Application Status</h3>
                    <span className={`status-badge ${applicationStatus}`}>
                      {applicationStatus?.toUpperCase()}
                    </span>
                    <p>You have already applied for this job.</p>
                    {applicationScores && applicationScores.totalScore > 0 && (
                      <div className="application-scores">
                        <h4>AI Assessment Scores</h4>
                        <div className="score-chart-container" style={{ margin: '15px 0', height: '200px' }}>
                          <Bar
                            data={{
                              labels: ['Resume', 'Aptitude', 'Interview'],
                              datasets: [
                                {
                                  label: 'Score',
                                  data: [
                                    applicationScores.resumeScore || 0,
                                    applicationScores.aptitudeScore || 0,
                                    applicationScores.interviewScore || 0
                                  ],
                                  backgroundColor: [
                                    'rgba(54, 162, 235, 0.8)',
                                    'rgba(75, 192, 192, 0.8)',
                                    'rgba(153, 102, 255, 0.8)'
                                  ],
                                  borderRadius: 4
                                }
                              ]
                            }}
                            options={{
                              responsive: true,
                              maintainAspectRatio: false,
                              scales: {
                                y: {
                                  beginAtZero: true,
                                  max: 100
                                }
                              },
                              plugins: {
                                legend: {
                                  display: false
                                }
                              }
                            }}
                          />
                        </div>
                        <div className="score-item total-score" style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid #eee' }}>
                          <span>Total:</span>
                          <strong>{applicationScores.totalScore}/300</strong>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <button
                    onClick={() => navigate(`/jobs/${id}/apply`)}
                    className="btn btn-primary btn-block"
                    disabled={job.status !== 'active'}
                  >
                    Test Your Ability & Apply
                  </button>
                )}
              </div>
            )}
            <div className="job-stats">
              <h3>Statistics</h3>
              <div className="stat-item">
                <span className="stat-label">Applications:</span>
                <span className="stat-value">{job.applications?.length || 0}</span>
              </div>
              <div className="stat-item">
                <span className="stat-label">Posted:</span>
                <span className="stat-value">{new Date(job.postedAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Admin/Recruiter Applications View */}
        {(user.role === 'admin' || user.role === 'recruiter') && job.applications?.length > 0 && (
          <div className="admin-applications-section">
            <h2>Applicant Tracking</h2>
            <div className="table-responsive">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Student Name</th>
                    <th>Email</th>
                    <th>Resume</th>
                    <th>Aptitude</th>
                    <th>Interview</th>
                    <th>Total Score</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {job.applications.map((app, index) => (
                    <tr key={app._id || index}>
                      <td>{app.studentId?.name || 'Unknown'}</td>
                      <td>{app.studentId?.email || 'N/A'}</td>
                      <td>{app.scores?.resumeScore || 0}</td>
                      <td>{app.scores?.aptitudeScore || 0}</td>
                      <td>{app.scores?.interviewScore || 0}</td>
                      <td><strong>{app.scores?.totalScore || 0}</strong></td>
                      <td>
                        <span className={`status-badge ${app.status}`}>
                          {app.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default JobDetails;

