import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './InterviewHistory.css';

const InterviewHistory = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [interviews, setInterviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all');

    useEffect(() => {
        fetchInterviews();
    }, []);

    const fetchInterviews = async () => {
        try {
            const res = await api.get('/interviews');
            setInterviews(res.data);
        } catch (error) {
            toast.error('Failed to fetch interviews');
        } finally {
            setLoading(false);
        }
    };

    const startNewInterview = async (type) => {
        try {
            const res = await api.post('/interviews/start', {
                interviewType: type,
                title: `${type} Interview`,
            });
            navigate(`/student/interview/${res.data._id}`);
        } catch (error) {
            toast.error('Failed to start interview');
        }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'in-progress':
                return <span className="badge badge-yellow">In Progress</span>;
            case 'submitted':
                return <span className="badge badge-blue">Submitted</span>;
            case 'evaluated':
                return <span className="badge badge-orange">Evaluated</span>;
            default:
                return <span className="badge">{status}</span>;
        }
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'aptitude':
                return 'type-aptitude';
            case 'technical':
                return 'type-technical';
            case 'hr':
                return 'type-hr';
            case 'behavioral':
                return 'type-behavioral';
            default:
                return '';
        }
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const filteredInterviews = interviews.filter((interview) => {
        if (filter === 'all') return true;
        return interview.status === filter;
    });

    if (loading) {
        return (
            <div className="interview-history">
                <div className="loading">Loading interviews...</div>
            </div>
        );
    }

    return (
        <div className="interview-history">
            <div className="history-container">
                <div className="history-header">
                    <h1>Interview Sessions</h1>
                    <p>Manage your aptitude and interview sessions</p>
                </div>

                <div className="start-interview-section">
                    <h2>Start New Interview</h2>
                    <div className="interview-types-grid">
                        <button
                            onClick={() => startNewInterview('aptitude')}
                            className="interview-type-btn aptitude"
                        >
                            <div className="type-icon">📊</div>
                            <div className="type-name">Aptitude Test</div>
                            <div className="type-desc">Math, Logic, Reasoning</div>
                        </button>

                        <button
                            onClick={() => startNewInterview('technical')}
                            className="interview-type-btn technical"
                        >
                            <div className="type-icon">💻</div>
                            <div className="type-name">Technical Interview</div>
                            <div className="type-desc">DSA, Programming</div>
                        </button>

                        <button
                            onClick={() => startNewInterview('hr')}
                            className="interview-type-btn hr"
                        >
                            <div className="type-icon">👔</div>
                            <div className="type-name">HR Interview</div>
                            <div className="type-desc">Motivation, Goals</div>
                        </button>

                        <button
                            onClick={() => startNewInterview('behavioral')}
                            className="interview-type-btn behavioral"
                        >
                            <div className="type-icon">🎯</div>
                            <div className="type-name">Behavioral Interview</div>
                            <div className="type-desc">Situations, Stories</div>
                        </button>
                    </div>
                </div>

                <div className="history-section">
                    <div className="section-header">
                        <h2>Your Interview History</h2>
                        <div className="filter-buttons">
                            <button
                                className={`filter-btn ${filter === 'all' ? 'active' : ''}`}
                                onClick={() => setFilter('all')}
                            >
                                All
                            </button>
                            <button
                                className={`filter-btn ${filter === 'in-progress' ? 'active' : ''}`}
                                onClick={() => setFilter('in-progress')}
                            >
                                In Progress
                            </button>
                            <button
                                className={`filter-btn ${filter === 'submitted' ? 'active' : ''}`}
                                onClick={() => setFilter('submitted')}
                            >
                                Submitted
                            </button>
                            <button
                                className={`filter-btn ${filter === 'evaluated' ? 'active' : ''}`}
                                onClick={() => setFilter('evaluated')}
                            >
                                Evaluated
                            </button>
                        </div>
                    </div>

                    {filteredInterviews.length === 0 ? (
                        <div className="no-interviews">
                            <p>No interviews yet. Start by clicking on one of the interview types above!</p>
                        </div>
                    ) : (
                        <div className="interviews-grid">
                            {filteredInterviews.map((interview) => (
                                <div key={interview._id} className={`interview-card ${getTypeColor(interview.interviewType)}`}>
                                    <div className="card-header">
                                        <div>
                                            <h3>{interview.title}</h3>
                                            <span className="interview-type-label">
                                                {interview.interviewType.toUpperCase()}
                                            </span>
                                        </div>
                                        {getStatusBadge(interview.status)}
                                    </div>

                                    <div className="card-body">
                                        <div className="info-row">
                                            <span className="label">Questions Answered:</span>
                                            <span className="value">
                                                {interview.responses.length}
                                            </span>
                                        </div>

                                        <div className="info-row">
                                            <span className="label">Session Duration:</span>
                                            <span className="value">
                                                {Math.round(interview.totalDuration / 60)} min
                                            </span>
                                        </div>

                                        {interview.score !== null && (
                                            <div className="info-row">
                                                <span className="label">Score:</span>
                                                <span className="value score">{interview.score}%</span>
                                            </div>
                                        )}

                                        <div className="info-row">
                                            <span className="label">Started:</span>
                                            <span className="value">{formatDate(interview.createdAt)}</span>
                                        </div>

                                        {interview.submittedAt && (
                                            <div className="info-row">
                                                <span className="label">Submitted:</span>
                                                <span className="value">{formatDate(interview.submittedAt)}</span>
                                            </div>
                                        )}

                                        {interview.feedback && (
                                            <div className="feedback-section">
                                                <span className="feedback-label">Feedback:</span>
                                                <p className="feedback-text">{interview.feedback}</p>
                                            </div>
                                        )}
                                    </div>

                                    <div className="card-footer">
                                        {interview.status === 'in-progress' ? (
                                            <Link
                                                to={`/student/interview/${interview._id}`}
                                                className="btn btn-continue"
                                            >
                                                ▶ Continue Interview
                                            </Link>
                                        ) : (
                                            <Link
                                                to={`/student/interview/${interview._id}`}
                                                className="btn btn-view"
                                            >
                                                👁️ View Details
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InterviewHistory;
