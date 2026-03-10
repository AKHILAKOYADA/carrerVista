import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './TestDetails.css';

const TestDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [test, setTest] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [startedAt, setStartedAt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [hasAttempted, setHasAttempted] = useState(false);
  const [timeLeft, setTimeLeft] = useState(null);
  const [isTimeUp, setIsTimeUp] = useState(false);

  useEffect(() => {
    fetchTest();
  }, [id]);

  const fetchTest = async () => {
    try {
      const res = await api.get(`/tests/${id}`);
      setTest(res.data);

      // Check if already attempted
      const attempt = res.data.attempts?.find((a) => {
        const attemptStudentId = a.studentId?._id || a.studentId;
        return attemptStudentId === user.id || attemptStudentId === user._id;
      });
      if (attempt) {
        setHasAttempted(true);
        fetchResults();
      } else {
        // Initialize answers array
        setAnswers(new Array(res.data.questions?.length || 0).fill(null));
        setStartedAt(new Date());
        setTimeLeft((res.data.duration || 60) * 60);
      }
    } catch (error) {
      toast.error('Failed to fetch test');
      navigate('/tests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (timeLeft === null || hasAttempted || result) return;

    if (timeLeft === 0) {
      setIsTimeUp(true);
      autoSubmit();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, hasAttempted, result]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const autoSubmit = () => {
    toast.warning('Time is up! Submitting your test automatically.');
    submitTestData(true);
  };

  const fetchResults = async () => {
    try {
      const res = await api.get(`/tests/${id}/results`);
      setResult(res.data);
    } catch (error) {
      toast.error('Failed to fetch results');
    }
  };

  const handleAnswerChange = (questionIndex, answerIndex) => {
    const newAnswers = [...answers];
    newAnswers[questionIndex] = answerIndex;
    setAnswers(newAnswers);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!window.confirm('Are you sure you want to submit? You cannot retake this test.')) {
      return;
    }
    submitTestData();
  };

  const submitTestData = async (isAuto = false) => {
    setSubmitting(true);
    try {
      const res = await api.post(`/tests/${id}/submit`, {
        answers,
        startedAt,
      });
      setResult(res.data);
      setHasAttempted(true);
      if (!isAuto) {
        toast.success('Test submitted successfully!');
      }
    } catch (error) {
      toast.error('Failed to submit test');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!test) {
    return <div className="error">Test not found</div>;
  }

  if (hasAttempted && result) {
    return (
      <div className="container">
        <div className="test-result-view">
          <button onClick={() => navigate('/tests')} className="btn btn-secondary">
            ← Back to Tests
          </button>
          <div className="result-card">
            <h1>Test Results</h1>
            <div className="result-summary">
              <div className="result-stat">
                <span className="stat-label">Your Score</span>
                <span className="stat-value">{result.percentage.toFixed(2)}%</span>
              </div>
              <div className="result-stat">
                <span className="stat-label">Marks Obtained</span>
                <span className="stat-value">{result.score} / {result.totalMarks}</span>
              </div>
              <div className="result-stat">
                <span className="stat-label">Status</span>
                <span className={`stat-value ${result.passed ? 'passed' : 'failed'}`}>
                  {result.passed ? 'Passed ✓' : 'Failed ✗'}
                </span>
              </div>
            </div>
            <div className="answers-review">
              <h2>Answer Review</h2>
              {result.answers?.map((answer, index) => {
                const question = test.questions?.[answer.questionIndex];
                return (
                  <div key={index} className="answer-item">
                    <div className="question-text">
                      <strong>Q{answer.questionIndex + 1}:</strong> {question?.question}
                    </div>
                    <div className="answer-details">
                      <span className={answer.isCorrect ? 'correct' : 'incorrect'}>
                        Your Answer: {question?.options[answer.selectedAnswer]}
                        {answer.isCorrect ? ' ✓' : ' ✗'}
                      </span>
                      {!answer.isCorrect && (
                        <span className="correct-answer">
                          Correct Answer: {question?.options[question.correctAnswer]}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="test-take">
        <button onClick={() => navigate('/tests')} className="btn btn-secondary">
          ← Back to Tests
        </button>
        <div className="test-header-info">
          <div className={`test-timer ${timeLeft < 60 ? 'low-time' : ''}`}>
            <span className="timer-icon">⏱️</span>
            <span className="timer-value">{timeLeft !== null ? formatTime(timeLeft) : '--:--'}</span>
          </div>
          <h1>{test.title}</h1>
          <div className="test-meta">
            <span>Duration: {test.duration} minutes</span>
            <span>Questions: {test.questions?.length || 0}</span>
            <span>Passing Score: {test.passingScore}%</span>
          </div>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="questions-list">
            {test.questions?.map((question, qIndex) => (
              <div key={qIndex} className="question-card">
                <div className="question-header">
                  <h3>Question {qIndex + 1}</h3>
                  <span className="question-marks">{question.marks || 1} mark(s)</span>
                </div>
                <p className="question-text">{question.question}</p>
                <div className="options-list">
                  {question.options.map((option, oIndex) => (
                    <label key={oIndex} className="option-label">
                      <input
                        type="radio"
                        name={`question-${qIndex}`}
                        value={oIndex}
                        checked={answers[qIndex] === oIndex}
                        onChange={() => handleAnswerChange(qIndex, oIndex)}
                        required
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="test-submit">
            <p>Please review all answers before submitting. You cannot retake this test.</p>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Test'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TestDetails;

