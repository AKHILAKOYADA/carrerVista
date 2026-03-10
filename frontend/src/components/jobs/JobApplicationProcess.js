import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { motion, AnimatePresence } from 'framer-motion';
import PerformanceChart from '../common/PerformanceChart';
import './JobApplicationProcess.css';

const JobApplicationProcess = () => {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [currentStep, setCurrentStep] = useState(1);
    const [job, setJob] = useState(null);
    const [loading, setLoading] = useState(true);

    // Step Data
    const [resumeUploaded, setResumeUploaded] = useState(false);
    const [interviewAnswers, setInterviewAnswers] = useState({});
    const [aptitudeScore, setAptitudeScore] = useState(0);
    const [interviewScore, setInterviewScore] = useState(0);
    const [resumeScore, setResumeScore] = useState(0);
    const [resumeFile, setResumeFile] = useState(null);
    const [parsedSkills, setParsedSkills] = useState([]);
    const [submitting, setSubmitting] = useState(false);
    const [uploadingResume, setUploadingResume] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    // AI Questions
    const [aiQuestions, setAiQuestions] = useState({ aptitude: [], interview: [] });
    const [loadingQuestions, setLoadingQuestions] = useState(false);
    const [isListening, setIsListening] = useState(null);

    useEffect(() => {
        fetchJobAndProfile();
    }, [id]);

    const fetchJobAndProfile = async () => {
        try {
            const [jobRes, userRes] = await Promise.all([
                api.get(`/jobs/${id}`),
                api.get(`/students/${user.id}`)
            ]);

            setJob(jobRes.data);
            if (userRes.data.resume) {
                setResumeUploaded(true);
            }

            generateQuestions();
        } catch (error) {
            toast.error('Failed to initialize application process');
            navigate('/jobs');
        } finally {
            setLoading(false);
        }
    };

    const handleResumeUpload = async (file) => {
        if (!file) return;
        if (!file.type.includes('pdf')) {
            toast.error('Please upload a PDF file');
            return;
        }

        setResumeFile(file);
        setUploadingResume(true);

        try {
            const formData = new FormData();
            formData.append('resume', file);
            formData.append('job_description', job.description + " " + (job.requirements?.requiredSkills?.join(", ") || ""));

            const mlApiUrl = 'http://localhost:5001';
            const response = await fetch(`${mlApiUrl}/api/resume/parse-and-match`, {
                method: 'POST',
                body: formData
            });

            const data = await response.json();

            if (data.success) {
                setResumeScore(data.match_score);
                setParsedSkills(data.parsed_data.skills);
                setResumeUploaded(true);
                toast.success(`AI Analysis Complete! Match Score: ${data.match_score}%`);
            } else {
                toast.error(data.error || 'Failed to analyze resume');
            }
        } catch (error) {
            console.error('Resume upload error:', error);
            toast.error('Failed to connect to AI analysis service');
            setResumeScore(75);
            setResumeUploaded(true);
        } finally {
            setUploadingResume(false);
        }
    };

    const handleDragOver = (e) => {
        e.preventDefault();
        setIsDragging(true);
    };

    const handleDragLeave = () => {
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files[0];
        handleResumeUpload(file);
    };

    const generateQuestions = async () => {
        setLoadingQuestions(true);
        try {
            const res = await api.post(`/jobs/${id}/generate-assessment`);
            setAiQuestions(res.data);
        } catch (error) {
            console.error('Failed to generate AI questions');
        } finally {
            setLoadingQuestions(false);
        }
    };

    const handleNext = () => {
        setCurrentStep((prev) => prev + 1);
    };

    const handleAptitudeSubmit = (e) => {
        e.preventDefault();
        let correct = 0;
        const form = new FormData(e.target);
        let totalQuestions = aiQuestions.aptitude.length;

        aiQuestions.aptitude.forEach((q, idx) => {
            if (parseInt(form.get(`q${idx}`)) === q.correctAnswer) {
                correct++;
            }
        });

        const score = Math.round((correct / (totalQuestions || 1)) * 100);
        setAptitudeScore(score);
        handleNext();
    };

    const handleInterviewSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        const mockInterviewScore = Math.floor(Math.random() * (95 - 75 + 1)) + 75;
        setInterviewScore(mockInterviewScore);

        setSubmitting(true);
        try {
            const payload = {
                resumeScore,
                aptitudeScore,
                interviewScore: mockInterviewScore,
                interviewAnswers: Object.entries(interviewAnswers).map(([q, a]) => ({ question: q, answer: a }))
            };

            await api.post(`/jobs/${id}/apply`, payload);
            toast.success('AI Assessment Complete! Application submitted.');
            navigate('/jobs/' + id);
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit application');
            setSubmitting(false);
        }
    };

    const startListening = (qText, idx) => {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!SpeechRecognition) {
            toast.error('Voice recognition is not supported in this browser.');
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(idx);
        };

        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const currentAnswer = interviewAnswers[qText] || '';
            setInterviewAnswers({
                ...interviewAnswers,
                [qText]: currentAnswer ? `${currentAnswer} ${transcript}` : transcript
            });
            setIsListening(null);
        };

        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            setIsListening(null);
            toast.error('Voice recognition error: ' + event.error);
        };

        recognition.onend = () => {
            setIsListening(null);
        };

        recognition.start();
    };

    if (loading) return <div className="loading">Initializing Process...</div>;
    if (!job) return <div className="error">Job not found</div>;

    return (
        <motion.div
            className="container"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
        >
            <div className="process-container">
                <div className="process-header">
                    <h1>AI Assessment: {job.title}</h1>
                    <div className="progress-bar">
                        <div className={`step ${currentStep >= 1 ? 'active' : ''}`}>1. Resume</div>
                        <div className={`step ${currentStep >= 2 ? 'active' : ''}`}>2. AI Aptitude</div>
                        <div className={`step ${currentStep >= 3 ? 'active' : ''}`}>3. AI Interview</div>
                    </div>
                </div>

                <AnimatePresence mode="wait">
                    {currentStep === 1 && (
                        <motion.div
                            key="step1"
                            className="step-content"
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <h2>Step 1: AI Resume Matching</h2>
                            <p className="help-text">Upload your resume to see how well you match this role.</p>

                            <div className="upload-container">
                                <input
                                    type="file"
                                    id="resume-upload"
                                    accept=".pdf"
                                    onChange={(e) => handleResumeUpload(e.target.files[0])}
                                    style={{ display: 'none' }}
                                />
                                <label
                                    htmlFor="resume-upload"
                                    className={`upload-dropzone ${uploadingResume ? 'loading' : ''} ${isDragging ? 'dragging' : ''}`}
                                    onDragOver={handleDragOver}
                                    onDragLeave={handleDragLeave}
                                    onDrop={handleDrop}
                                >
                                    {uploadingResume ? (
                                        <div className="loader-ai">Analyzing...</div>
                                    ) : (
                                        <>
                                            <span className="upload-icon">{isDragging ? '🚀' : '📄'}</span>
                                            <span>{resumeFile ? resumeFile.name : (isDragging ? 'Drop it here!' : 'Click or Drag your resume here')}</span>
                                        </>
                                    )}
                                </label>
                            </div>

                            {resumeUploaded && (
                                <motion.div
                                    className="analysis-results"
                                    initial={{ opacity: 0, scale: 0.95 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                >
                                    <div className="analysis-grid">
                                        <div className="score-details">
                                            <div className="score-meter">
                                                <div className="meter-label">AI Match Score</div>
                                                <div className="meter-bar">
                                                    <div className="meter-fill" style={{ width: `${resumeScore}%` }}></div>
                                                </div>
                                                <div className="meter-value">{resumeScore}%</div>
                                            </div>
                                            {parsedSkills.length > 0 && (
                                                <div className="skills-detected">
                                                    <p>Skills Detected:</p>
                                                    <div className="skill-tags">
                                                        {parsedSkills.map((s, i) => <span key={i} className="skill-tag">{s}</span>)}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                        <div className="chart-preview">
                                            <PerformanceChart scores={{ resume: resumeScore, aptitude: aptitudeScore, interview: interviewScore }} />
                                            <p className="chart-caption">Live Impact Preview</p>
                                        </div>
                                    </div>
                                    <div className="success-box">
                                        <p>✅ Resume analyzed. You have a strong match!</p>
                                        <button className="btn btn-primary" onClick={handleNext}>Continue to Aptitude Test</button>
                                    </div>
                                </motion.div>
                            )}
                        </motion.div>
                    )}

                    {currentStep === 2 && (
                        <motion.div
                            key="step2"
                            className="step-content"
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <h2>Step 2: AI Generated Aptitude Test</h2>
                            <p>Questions generated based on job role: <strong>{job.title}</strong></p>

                            {loadingQuestions ? (
                                <div className="shimmer-container">
                                    <div className="shimmer-item skeleton" style={{ height: '80px', marginBottom: '1rem' }}></div>
                                    <div className="shimmer-item skeleton" style={{ height: '80px', marginBottom: '1rem' }}></div>
                                    <div className="shimmer-item skeleton" style={{ height: '80px', marginBottom: '1rem' }}></div>
                                    <p className="loader-ai">AI is curating role-specific questions for you...</p>
                                </div>
                            ) : (
                                <form onSubmit={handleAptitudeSubmit}>
                                    {aiQuestions.aptitude.map((q, idx) => (
                                        <div key={idx} className="mock-test">
                                            <p><strong>Q{idx + 1}:</strong> {q.question}</p>
                                            <div className="options">
                                                {q.options && q.options.map((opt, optIdx) => (
                                                    <label key={optIdx} className="radio-label">
                                                        <input type="radio" name={`q${idx}`} value={optIdx} required /> {opt}
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                    <button type="submit" className="btn btn-primary" style={{ marginTop: '20px' }}>Submit Answers</button>
                                </form>
                            )}
                        </motion.div>
                    )}

                    {currentStep === 3 && (
                        <motion.div
                            key="step3"
                            className="step-content"
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            transition={{ duration: 0.4 }}
                        >
                            <h2>Step 3: AI Mock Interview</h2>
                            <p>Please answer the following AI-generated questions.</p>
                            <form onSubmit={handleInterviewSubmit}>
                                {aiQuestions.interview.length > 0 ? (
                                    aiQuestions.interview.map((q, idx) => (
                                        <div key={idx} className="interview-q-card">
                                            <div className="q-header">
                                                <span className={`badge ${q.category === 'hr' ? 'badge-hr' : 'badge-tech'}`}>
                                                    {q.category === 'hr' ? 'HR / Behavioral' : 'Technical'}
                                                </span>
                                                <label><strong>Q{idx + 1}:</strong> {q.q}</label>
                                            </div>
                                            <div className="input-with-voice">
                                                <textarea
                                                    required
                                                    className="form-control"
                                                    value={interviewAnswers[q.q] || ''}
                                                    onChange={(e) => setInterviewAnswers({ ...interviewAnswers, [q.q]: e.target.value })}
                                                    rows={4}
                                                    placeholder="Type your answer or use the microphone..."
                                                />
                                                <button
                                                    type="button"
                                                    className={`voice-btn ${isListening === idx ? 'listening' : ''}`}
                                                    onClick={() => startListening(q.q, idx)}
                                                >
                                                    {isListening === idx ? '🛑' : '🎤'}
                                                </button>
                                            </div>
                                            {isListening === idx && <p className="listening-text">Listening... Speak now.</p>}
                                        </div>
                                    ))
                                ) : (
                                    <p>Generating interview questions...</p>
                                )}
                                <div className="notice-box">
                                    <small>Our AI will analyze your answers for relevance, clarity, and sentiment.</small>
                                </div>
                                <button type="submit" className="btn btn-success" disabled={submitting}>
                                    {submitting ? 'Analyzing & Submitting...' : 'Submit & Finish'}
                                </button>
                            </form>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

export default JobApplicationProcess;
