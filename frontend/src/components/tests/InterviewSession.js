import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import VoiceRecorder from './VoiceRecorder';
import { toast } from 'react-toastify';
import './InterviewSession.css';

const InterviewSession = () => {
    const { interviewId } = useParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const [interview, setInterview] = useState(null);
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [questions, setQuestions] = useState([]);
    const [responses, setResponses] = useState({});
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [recordingData, setRecordingData] = useState(null);

    useEffect(() => {
        fetchInterview();
    }, [interviewId]);

    const fetchInterview = async () => {
        try {
            const res = await api.get(`/interviews/${interviewId}`);
            setInterview(res.data);

            // Fetch questions based on interview type
            const questionsRes = await api.get(
                `/interviews/questions/${res.data.interviewType}`
            );
            setQuestions(questionsRes.data.questions);

            // Load existing responses
            const responsesMap = {};
            res.data.responses.forEach((resp) => {
                responsesMap[resp.questionId] = resp;
            });
            setResponses(responsesMap);

            setLoading(false);
        } catch (error) {
            toast.error('Failed to load interview');
            setLoading(false);
        }
    };

    const handleRecordingComplete = (recordingData) => {
        setRecordingData(recordingData);
    };

    const saveResponse = async () => {
        if (!recordingData && !responses[questions[currentQuestionIndex].id]) {
            toast.warning('Please record your answer before proceeding');
            return;
        }

        try {
            const questionId = questions[currentQuestionIndex].id;
            const question = questions[currentQuestionIndex].question;

            const response = {
                questionId,
                question,
                voiceRecording: recordingData?.audio || responses[questionId]?.voiceRecording,
                duration: recordingData?.duration || responses[questionId]?.duration || 0,
            };

            const res = await api.post(
                `/interviews/${interviewId}/response`,
                response
            );

            // Update local responses
            setResponses({
                ...responses,
                [questionId]: response,
            });

            setInterview(res.data);
            setRecordingData(null);

            toast.success('Response saved');

            // Move to next question
            if (currentQuestionIndex < questions.length - 1) {
                setCurrentQuestionIndex(currentQuestionIndex + 1);
            }
        } catch (error) {
            toast.error('Failed to save response');
        }
    };

    const handleSubmit = async () => {
        if (Object.keys(responses).length === 0) {
            toast.error('Please answer at least one question');
            return;
        }

        if (
            !window.confirm(
                'Are you sure you want to submit? You cannot make changes after submission.'
            )
        ) {
            return;
        }

        setSubmitting(true);
        try {
            const res = await api.post(`/interviews/${interviewId}/submit`);
            toast.success('Interview submitted successfully');
            navigate('/student/interviews');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to submit interview');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="interview-session">
                <div className="loading-spinner">Loading interview...</div>
            </div>
        );
    }

    if (!interview || questions.length === 0) {
        return (
            <div className="interview-session">
                <div className="error-message">Interview not found</div>
            </div>
        );
    }

    const currentQuestion = questions[currentQuestionIndex];
    const isAnswered = responses[currentQuestion.id] ? true : false;
    const totalAnswered = Object.keys(responses).length;

    return (
        <div className="interview-session">
            <div className="interview-container">
                <div className="interview-header">
                    <h1>{interview.title}</h1>
                    <div className="interview-meta">
                        <span className="interview-type">{interview.interviewType.toUpperCase()}</span>
                        <span className="question-counter">
                            Question {currentQuestionIndex + 1} of {questions.length}
                        </span>
                    </div>
                </div>

                <div className="interview-progress">
                    <div className="progress-bar">
                        <div
                            className="progress-fill"
                            style={{
                                width: `${((currentQuestionIndex + 1) / questions.length) * 100}%`,
                            }}
                        ></div>
                    </div>
                    <div className="progress-text">
                        {totalAnswered} of {questions.length} questions answered
                    </div>
                </div>

                <div className="question-section">
                    <div className="question-card">
                        <div className="question-number">Question {currentQuestionIndex + 1}</div>
                        <div className="question-text">{currentQuestion.question}</div>
                        <div className="question-meta">
                            <span className="question-type">{currentQuestion.type}</span>
                            <span className="question-category">{currentQuestion.category}</span>
                            {isAnswered && <span className="answered-badge">✓ Answered</span>}
                        </div>
                    </div>

                    <VoiceRecorder
                        onRecordingComplete={handleRecordingComplete}
                        maxDuration={120}
                    />

                    <div className="response-actions">
                        <button
                            onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                            disabled={currentQuestionIndex === 0}
                            className="btn btn-nav"
                        >
                            ← Previous
                        </button>

                        <button
                            onClick={saveResponse}
                            disabled={!recordingData && !isAnswered}
                            className="btn btn-save"
                        >
                            {isAnswered ? '✓ Saved' : 'Save Response'}
                        </button>

                        <button
                            onClick={() =>
                                setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))
                            }
                            disabled={currentQuestionIndex === questions.length - 1}
                            className="btn btn-nav"
                        >
                            Next →
                        </button>
                    </div>
                </div>

                <div className="navigation-panel">
                    <div className="question-navigator">
                        <h3>Questions Overview</h3>
                        <div className="question-grid">
                            {questions.map((q, idx) => (
                                <button
                                    key={q.id}
                                    onClick={() => setCurrentQuestionIndex(idx)}
                                    className={`question-btn ${idx === currentQuestionIndex ? 'active' : ''} ${responses[q.id] ? 'answered' : ''
                                        }`}
                                    title={q.question}
                                >
                                    {idx + 1}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="submit-section">
                        <div className="submit-info">
                            <p>You have answered {totalAnswered} out of {questions.length} questions.</p>
                            <small>You can review and change your answers before submitting.</small>
                        </div>
                        <button
                            onClick={handleSubmit}
                            disabled={totalAnswered === 0 || submitting}
                            className="btn btn-submit"
                        >
                            {submitting ? 'Submitting...' : '📤 Submit Interview'}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default InterviewSession;
