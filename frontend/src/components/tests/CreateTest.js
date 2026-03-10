import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './CreateTest.css';

const CreateTest = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({
        title: '',
        description: '',
        duration: 30, // Default 30 mins
        passingScore: 50, // Default 50%
        questions: [
            {
                question: '',
                options: ['', '', '', ''],
                correctAnswer: '',
                marks: 1
            }
        ]
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({
            ...formData,
            [name]: value
        });
    };

    const handleQuestionChange = (index, field, value) => {
        const newQuestions = [...formData.questions];
        newQuestions[index][field] = value;
        setFormData({ ...formData, questions: newQuestions });
    };

    const handleOptionChange = (qIndex, oIndex, value) => {
        const newQuestions = [...formData.questions];
        newQuestions[qIndex].options[oIndex] = value;
        setFormData({ ...formData, questions: newQuestions });
    };

    const addQuestion = () => {
        setFormData({
            ...formData,
            questions: [
                ...formData.questions,
                {
                    question: '',
                    options: ['', '', '', ''],
                    correctAnswer: '',
                    marks: 1
                }
            ]
        });
    };

    const removeQuestion = (index) => {
        if (formData.questions.length === 1) return;
        const newQuestions = formData.questions.filter((_, i) => i !== index);
        setFormData({ ...formData, questions: newQuestions });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation
        const isValid = formData.questions.every(q =>
            q.question &&
            q.options.every(o => o) &&
            q.correctAnswer &&
            q.options.includes(q.correctAnswer)
        );

        if (!isValid) {
            toast.error('Please fill all question fields and ensure correct answer matches one of the options.');
            return;
        }

        setLoading(true);

        try {
            await api.post('/tests', formData);
            toast.success('Test created successfully!');
            navigate('/tests');
        } catch (error) {
            toast.error(error.response?.data?.message || 'Failed to create test');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container">
            <div className="create-test-container">
                <h1>Create New Test</h1>
                <form onSubmit={handleSubmit}>
                    <div className="form-section">
                        <h3>Test Details</h3>
                        <div className="form-group">
                            <label>Title</label>
                            <input
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="e.g. General Aptitude Test"
                            />
                        </div>
                        <div className="form-group">
                            <label>Description</label>
                            <textarea
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows="3"
                                placeholder="Brief description of the test..."
                            />
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label>Duration (minutes)</label>
                                <input
                                    type="number"
                                    name="duration"
                                    value={formData.duration}
                                    onChange={handleChange}
                                    min="5"
                                    required
                                />
                            </div>
                            <div className="form-group">
                                <label>Passing Score (%)</label>
                                <input
                                    type="number"
                                    name="passingScore"
                                    value={formData.passingScore}
                                    onChange={handleChange}
                                    min="0"
                                    max="100"
                                    required
                                />
                            </div>
                        </div>
                    </div>

                    <div className="form-section">
                        <h3>Questions</h3>
                        {formData.questions.map((q, qIndex) => (
                            <div key={qIndex} className="question-card">
                                <div className="question-header">
                                    <h4>Question {qIndex + 1}</h4>
                                    {formData.questions.length > 1 && (
                                        <button
                                            type="button"
                                            className="btn btn-danger btn-sm"
                                            onClick={() => removeQuestion(qIndex)}
                                        >
                                            Delete
                                        </button>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Question Text</label>
                                    <input
                                        type="text"
                                        value={q.question}
                                        onChange={(e) => handleQuestionChange(qIndex, 'question', e.target.value)}
                                        required
                                        placeholder="Enter question..."
                                    />
                                </div>

                                <div className="options-grid">
                                    {q.options.map((option, oIndex) => (
                                        <div key={oIndex} className="form-group">
                                            <label>Option {oIndex + 1}</label>
                                            <input
                                                type="text"
                                                value={option}
                                                onChange={(e) => handleOptionChange(qIndex, oIndex, e.target.value)}
                                                required
                                                placeholder={`Option ${oIndex + 1}`}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="form-row">
                                    <div className="form-group">
                                        <label>Correct Answer</label>
                                        <select
                                            value={q.correctAnswer}
                                            onChange={(e) => handleQuestionChange(qIndex, 'correctAnswer', e.target.value)}
                                            required
                                        >
                                            <option value="">Select Correct Option</option>
                                            {q.options.map((opt, i) => (
                                                opt && <option key={i} value={opt}>{opt}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Marks</label>
                                        <input
                                            type="number"
                                            value={q.marks}
                                            onChange={(e) => handleQuestionChange(qIndex, 'marks', parseInt(e.target.value) || 1)}
                                            min="1"
                                            required
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}

                        <button type="button" className="btn btn-secondary btn-block" onClick={addQuestion}>
                            + Add Question
                        </button>
                    </div>

                    <div className="form-actions">
                        <button type="button" className="btn btn-secondary" onClick={() => navigate('/tests')}>
                            Cancel
                        </button>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Creating...' : 'Create Test'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateTest;
