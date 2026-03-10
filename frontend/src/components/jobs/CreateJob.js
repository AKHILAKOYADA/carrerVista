import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './CreateJob.css';

const CreateJob = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [currentStep, setCurrentStep] = useState(1);

    const [formData, setFormData] = useState({
        title: '',
        companyName: '',
        description: '',
        location: '',
        jobType: 'full-time',
        deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        salaryMin: '',
        salaryMax: '',
        requirements: {
            minCGPA: 0,
            minAptitudeScore: 0,
            requiredSkills: '',
        },
        interviewQuestions: ['Tell me about yourself', 'Why do you want this job?'],
        screeningRounds: [
            { name: 'Aptitude Test', order: 1, status: 'active' },
            { name: 'Technical Interview', order: 2, status: 'active' },
            { name: 'HR Interview', order: 3, status: 'active' }
        ]
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name.includes('.')) {
            const [parent, child] = name.split('.');
            setFormData(prev => ({
                ...prev,
                [parent]: {
                    ...prev[parent],
                    [child]: value
                }
            }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleNext = (e) => {
        if (e) e.preventDefault();
        setCurrentStep(prev => prev + 1);
    };

    const handlePrev = () => {
        setCurrentStep(prev => prev - 1);
    };

    const handleQuestionChange = (index, value) => {
        const newQuestions = [...formData.interviewQuestions];
        newQuestions[index] = value;
        setFormData(prev => ({ ...prev, interviewQuestions: newQuestions }));
    };

    const addQuestion = () => {
        setFormData(prev => ({
            ...prev,
            interviewQuestions: [...prev.interviewQuestions, '']
        }));
    };

    const removeQuestion = (index) => {
        const newQuestions = formData.interviewQuestions.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, interviewQuestions: newQuestions }));
    };

    const handleRoundChange = (index, field, value) => {
        const newRounds = [...formData.screeningRounds];
        newRounds[index] = { ...newRounds[index], [field]: value };
        setFormData(prev => ({ ...prev, screeningRounds: newRounds }));
    };

    const addRound = () => {
        setFormData(prev => ({
            ...prev,
            screeningRounds: [
                ...prev.screeningRounds,
                { name: '', order: prev.screeningRounds.length + 1, status: 'active' }
            ]
        }));
    };

    const removeRound = (index) => {
        const newRounds = formData.screeningRounds.filter((_, i) => i !== index);
        // Re-order remaining rounds
        const reordered = newRounds.map((r, i) => ({ ...r, order: i + 1 }));
        setFormData(prev => ({ ...prev, screeningRounds: reordered }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const payload = {
                ...formData,
                salary: {
                    min: formData.salaryMin ? Number(formData.salaryMin) : undefined,
                    max: formData.salaryMax ? Number(formData.salaryMax) : undefined
                },
                requirements: {
                    ...formData.requirements,
                    minCGPA: Number(formData.requirements.minCGPA) || 0,
                    minAptitudeScore: Number(formData.requirements.minAptitudeScore) || 0,
                    requiredSkills: formData.requirements.requiredSkills
                        ? formData.requirements.requiredSkills.split(',').map(s => s.trim()).filter(s => s)
                        : []
                },
                interviewQuestions: formData.interviewQuestions.filter(q => q && q.trim().length > 0),
                screeningRounds: formData.screeningRounds.filter(r => r.name && r.name.trim().length > 0)
            };

            await api.post('/jobs', payload);
            toast.success('Job posted successfully!');
            navigate('/jobs');
        } catch (error) {
            console.error('Create job error:', error);
            toast.error(error.response?.data?.message || 'Failed to create job');
        } finally {
            setLoading(false);
        }
    };

    const steps = [
        { id: 1, title: 'Basic Info' },
        { id: 2, title: 'Requirements' },
        { id: 3, title: 'Screening Rounds' },
        { id: 4, title: 'Interview Qs' }
    ];

    return (
        <div className="container">
            <div className="create-job-container">
                <h1>Post a New Job</h1>

                <div className="stepper">
                    {steps.map(step => (
                        <div key={step.id} className={`step-item ${currentStep >= step.id ? 'active' : ''}`}>
                            <div className="step-number">{step.id}</div>
                            <div className="step-label">{step.title}</div>
                        </div>
                    ))}
                </div>

                <form onSubmit={handleSubmit}>
                    {currentStep === 1 && (
                        <div className="form-section fade-in slide-up">
                            <h3>Step 1: Basic Information</h3>
                            <div className="form-group">
                                <label>Job Title</label>
                                <input type="text" name="title" value={formData.title} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label>Company Name</label>
                                <input type="text" name="companyName" value={formData.companyName} onChange={handleChange} required placeholder="e.g. Google, Amazon" />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Job Type</label>
                                    <select name="jobType" value={formData.jobType} onChange={handleChange}>
                                        <option value="full-time">Full Time</option>
                                        <option value="internship">Internship</option>
                                        <option value="contract">Contract</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label>Location</label>
                                    <input type="text" name="location" value={formData.location} onChange={handleChange} required />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Description</label>
                                <textarea name="description" value={formData.description} onChange={handleChange} required rows={4} />
                            </div>
                            <div className="form-group">
                                <label>Deadline</label>
                                <input type="date" name="deadline" value={formData.deadline} onChange={handleChange} required />
                            </div>
                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={() => navigate('/jobs')}>Cancel</button>
                                <button type="button" className="btn btn-primary" onClick={handleNext}>Next Step</button>
                            </div>
                        </div>
                    )}

                    {currentStep === 2 && (
                        <div className="form-section fade-in slide-up">
                            <h3>Step 2: Requirements & Salary</h3>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Min CGPA</label>
                                    <input type="number" step="0.1" name="requirements.minCGPA" value={formData.requirements.minCGPA} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Min Aptitude Score</label>
                                    <input type="number" name="requirements.minAptitudeScore" value={formData.requirements.minAptitudeScore} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="form-group">
                                <label>Skill Set (for AI Generation)</label>
                                <input
                                    type="text"
                                    name="requirements.requiredSkills"
                                    value={formData.requirements.requiredSkills}
                                    onChange={handleChange}
                                    placeholder="e.g. java, react, sql (comma separated)"
                                />
                            </div>
                            <div className="form-row">
                                <div className="form-group">
                                    <label>Min Salary</label>
                                    <input type="number" name="salaryMin" value={formData.salaryMin} onChange={handleChange} />
                                </div>
                                <div className="form-group">
                                    <label>Max Salary</label>
                                    <input type="number" name="salaryMax" value={formData.salaryMax} onChange={handleChange} />
                                </div>
                            </div>
                            <div className="form-actions">
                                <button type="button" className="btn btn-secondary" onClick={handlePrev}>Previous</button>
                                <button type="button" className="btn btn-primary" onClick={handleNext}>Next Step</button>
                            </div>
                        </div>
                    )}

                    {currentStep === 3 && (
                        <div className="form-section fade-in slide-up">
                            <h3>Step 3: Screening Rounds</h3>
                            <p className="help-text">Define the sequence of evaluation for this job.</p>
                            <div className="rounds-list">
                                {formData.screeningRounds.map((round, idx) => (
                                    <div key={idx} className="round-item-row">
                                        <div className="round-order">{round.order}</div>
                                        <input
                                            type="text"
                                            value={round.name}
                                            onChange={(e) => handleRoundChange(idx, 'name', e.target.value)}
                                            placeholder={`Round Name (e.g. Group Discussion)`}
                                            required
                                        />
                                        <button type="button" className="btn btn-danger btn-sm" onClick={() => removeRound(idx)}>×</button>
                                    </div>
                                ))}
                                <button type="button" className="btn btn-secondary btn-sm" onClick={addRound}>+ Add Round</button>
                            </div>
                            <div className="form-actions" style={{ marginTop: '20px' }}>
                                <button type="button" className="btn btn-secondary" onClick={handlePrev}>Previous</button>
                                <button type="button" className="btn btn-primary" onClick={handleNext}>Next Step</button>
                            </div>
                        </div>
                    )}

                    {currentStep === 4 && (
                        <div className="form-section fade-in slide-up">
                            <h3>Step 4: Interview Process</h3>
                            <p className="help-text">Add questions for the mock interview stage.</p>
                            {formData.interviewQuestions.map((q, idx) => (
                                <div key={idx} className="question-row">
                                    <input
                                        type="text"
                                        value={q}
                                        onChange={(e) => handleQuestionChange(idx, e.target.value)}
                                        placeholder={`Question ${idx + 1}`}
                                        required
                                    />
                                    <button type="button" className="btn btn-danger btn-sm" onClick={() => removeQuestion(idx)}>×</button>
                                </div>
                            ))}
                            <button type="button" className="btn btn-secondary btn-sm" onClick={addQuestion}>+ Add Question</button>

                            <div className="form-actions" style={{ marginTop: '20px' }}>
                                <button type="button" className="btn btn-secondary" onClick={handlePrev}>Previous</button>
                                <button type="submit" className="btn btn-success" disabled={loading}>
                                    {loading ? 'Posting...' : 'Finish & Post Job'}
                                </button>
                            </div>
                        </div>
                    )}
                </form>
            </div>
        </div>
    );
};

export default CreateJob;
