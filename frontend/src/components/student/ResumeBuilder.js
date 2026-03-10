import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './ResumeBuilder.css';

const ResumeBuilder = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({
        personalInfo: {
            name: user?.name || '',
            email: user?.email || '',
            phone: '',
            address: '',
            summary: '',
            linkedin: '',
            portfolio: ''
        },
        education: [{ school: '', degree: '', year: '', cgpa: '' }],
        experience: [{ company: '', role: '', duration: '', description: '' }],
        projects: [{ title: '', description: '', link: '' }],
        skills: [''],
        certifications: [{ name: '', issuer: '', year: '' }]
    });

    const [generating, setGenerating] = useState(false);

    const handleChange = (section, index, field, value) => {
        const newData = { ...formData };
        if (Array.isArray(newData[section])) {
            newData[section][index][field] = value;
        } else if (typeof newData[section] === 'object') {
            newData[section][field] = value;
        } else {
            newData[section][index] = value;
        }
        setFormData(newData);
    };

    const addField = (section, template) => {
        setFormData({ ...formData, [section]: [...formData[section], template] });
    };

    const removeField = (section, index) => {
        const newData = { ...formData };
        newData[section].splice(index, 1);
        setFormData(newData);
    };

    const handleSkillChange = (index, value) => {
        const newSkills = [...formData.skills];
        newSkills[index] = value;
        setFormData({ ...formData, skills: newSkills });
    };

    const calculateATSScore = () => {
        let score = 0;
        const info = formData.personalInfo;
        if (info.name) score += 5;
        if (info.email) score += 5;
        if (info.phone) score += 5;
        if (info.summary && info.summary.length > 50) score += 10;

        if (formData.education.some(e => e.school && e.degree)) score += 15;
        if (formData.experience.some(e => e.company && e.description.length > 30)) score += 20;
        if (formData.skills.filter(s => s.trim()).length >= 5) score += 15;
        if (formData.projects.some(p => p.title)) score += 15;
        if (formData.certifications.some(c => c.name)) score += 10;

        return Math.min(score, 100);
    };

    const handlePrint = () => {
        window.print();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setGenerating(true);
        try {
            await api.put(`/students/${user.id}`, {
                resume: JSON.stringify(formData),
                skills: formData.skills.filter(s => s.trim())
            });
            toast.success('Resume data saved successfully! Profile updated.');
        } catch (error) {
            toast.error('Failed to save resume data');
        } finally {
            setGenerating(false);
        }
    };

    return (
        <motion.div
            className="container"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
        >
            <div className="resume-builder-container">
                <div className="builder-header no-print">
                    <h1>ATS-Friendly Resume Builder</h1>
                    <div className="ats-score-badge">
                        <div className="score-circle" style={{ borderColor: calculateATSScore() > 70 ? '#10b981' : '#f59e0b' }}>
                            <span>{calculateATSScore()}</span>
                        </div>
                        <div className="score-info">
                            <strong>ATS Score</strong>
                            <small>{calculateATSScore() > 70 ? 'Ready for Application' : 'Needs Improvement'}</small>
                        </div>
                    </div>
                </div>

                <div className="builder-layout">
                    {/* LEFT: FORM SECTION */}
                    <div className="builder-form no-print">
                        <form onSubmit={handleSubmit}>
                            <section className="builder-section card">
                                <h2>Profile Summary</h2>
                                <textarea
                                    placeholder="Write a professional summary (e.g., Aspiring Software Engineer with experience in...)"
                                    value={formData.personalInfo.summary}
                                    onChange={(e) => handleChange('personalInfo', null, 'summary', e.target.value)}
                                    rows={4}
                                />
                            </section>

                            <section className="builder-section card">
                                <h2>Personal Information</h2>
                                <div className="grid-2">
                                    <div className="form-group">
                                        <label>Full Name</label>
                                        <input
                                            type="text"
                                            value={formData.personalInfo.name}
                                            onChange={(e) => handleChange('personalInfo', null, 'name', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Email</label>
                                        <input
                                            type="email"
                                            value={formData.personalInfo.email}
                                            onChange={(e) => handleChange('personalInfo', null, 'email', e.target.value)}
                                            required
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>Phone</label>
                                        <input
                                            type="text"
                                            value={formData.personalInfo.phone}
                                            onChange={(e) => handleChange('personalInfo', null, 'phone', e.target.value)}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label>LinkedIn</label>
                                        <input
                                            type="text"
                                            value={formData.personalInfo.linkedin}
                                            onChange={(e) => handleChange('personalInfo', null, 'linkedin', e.target.value)}
                                            placeholder="linkedin.com/in/username"
                                        />
                                    </div>
                                </div>
                            </section>

                            <section className="builder-section card">
                                <div className="section-header-row">
                                    <h2>Education</h2>
                                    <button type="button" onClick={() => addField('education', { school: '', degree: '', year: '', cgpa: '' })} className="btn btn-sm btn-secondary">+ Add</button>
                                </div>
                                {formData.education.map((edu, idx) => (
                                    <div key={idx} className="entry-block">
                                        <div className="grid-2">
                                            <input placeholder="School/University" value={edu.school} onChange={(e) => handleChange('education', idx, 'school', e.target.value)} />
                                            <input placeholder="Degree" value={edu.degree} onChange={(e) => handleChange('education', idx, 'degree', e.target.value)} />
                                            <input placeholder="Year" value={edu.year} onChange={(e) => handleChange('education', idx, 'year', e.target.value)} />
                                            <input placeholder="CGPA" value={edu.cgpa} onChange={(e) => handleChange('education', idx, 'cgpa', e.target.value)} />
                                        </div>
                                        {formData.education.length > 1 && <button type="button" onClick={() => removeField('education', idx)} className="btn-remove-block">Remove</button>}
                                    </div>
                                ))}
                            </section>

                            <section className="builder-section card">
                                <div className="section-header-row">
                                    <h2>Experience</h2>
                                    <button type="button" onClick={() => addField('experience', { company: '', role: '', duration: '', description: '' })} className="btn btn-sm btn-secondary">+ Add</button>
                                </div>
                                {formData.experience.map((exp, idx) => (
                                    <div key={idx} className="entry-block">
                                        <div className="grid-3">
                                            <input placeholder="Company" value={exp.company} onChange={(e) => handleChange('experience', idx, 'company', e.target.value)} />
                                            <input placeholder="Role" value={exp.role} onChange={(e) => handleChange('experience', idx, 'role', e.target.value)} />
                                            <input placeholder="Duration" value={exp.duration} onChange={(e) => handleChange('experience', idx, 'duration', e.target.value)} />
                                        </div>
                                        <textarea placeholder="Description of your responsibilities..." value={exp.description} onChange={(e) => handleChange('experience', idx, 'description', e.target.value)} />
                                        {formData.experience.length > 1 && <button type="button" onClick={() => removeField('experience', idx)} className="btn-remove-block">Remove</button>}
                                    </div>
                                ))}
                            </section>

                            <section className="builder-section card">
                                <div className="section-header-row">
                                    <h2>Skills</h2>
                                    <button type="button" onClick={() => setFormData({ ...formData, skills: [...formData.skills, ''] })} className="btn btn-sm btn-secondary">+ Add</button>
                                </div>
                                <div className="skill-input-grid">
                                    {formData.skills.map((skill, idx) => (
                                        <div key={idx} className="skill-entry">
                                            <input placeholder="e.g. React.js" value={skill} onChange={(e) => handleSkillChange(idx, e.target.value)} />
                                            {formData.skills.length > 1 && <button type="button" onClick={() => removeField('skills', idx)} className="btn-remove">×</button>}
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section className="builder-section card">
                                <div className="section-header-row">
                                    <h2>Certifications</h2>
                                    <button type="button" onClick={() => addField('certifications', { name: '', issuer: '', year: '' })} className="btn btn-sm btn-secondary">+ Add</button>
                                </div>
                                {formData.certifications.map((cert, idx) => (
                                    <div key={idx} className="entry-row">
                                        <input placeholder="Certification Name" value={cert.name} onChange={(e) => handleChange('certifications', idx, 'name', e.target.value)} />
                                        <input placeholder="Issuer" value={cert.issuer} onChange={(e) => handleChange('certifications', idx, 'issuer', e.target.value)} />
                                        <input placeholder="Year" value={cert.year} onChange={(e) => handleChange('certifications', idx, 'year', e.target.value)} />
                                        {formData.certifications.length > 1 && <button type="button" onClick={() => removeField('certifications', idx)} className="btn-remove">×</button>}
                                    </div>
                                ))}
                            </section>

                            <div className="builder-actions">
                                <button type="submit" className="btn btn-success btn-lg" disabled={generating}>
                                    {generating ? 'Saving...' : 'Save & Update Profile'}
                                </button>
                                <button type="button" onClick={handlePrint} className="btn btn-primary btn-lg">
                                    Download / Print PDF
                                </button>
                            </div>
                        </form>
                    </div>

                    {/* RIGHT: LIVE PREVIEW SECTION */}
                    <div className="resume-preview">
                        <div className="preview-container" id="resume-to-print">
                            <header className="preview-header">
                                <h1>{formData.personalInfo.name || 'Your Name'}</h1>
                                <div className="contact-info">
                                    <span>{formData.personalInfo.email}</span>
                                    {formData.personalInfo.phone && <span> | {formData.personalInfo.phone}</span>}
                                    {formData.personalInfo.linkedin && <span> | {formData.personalInfo.linkedin}</span>}
                                </div>
                            </header>

                            {formData.personalInfo.summary && (
                                <div className="preview-section">
                                    <h3 className="section-title">Professional Summary</h3>
                                    <p>{formData.personalInfo.summary}</p>
                                </div>
                            )}

                            <div className="preview-section">
                                <h3 className="section-title">Education</h3>
                                {formData.education.map((edu, idx) => (
                                    <div key={idx} className="preview-item">
                                        <div className="preview-item-header">
                                            <strong>{edu.school || 'School Name'}</strong>
                                            <span>{edu.year}</span>
                                        </div>
                                        <div className="preview-item-sub">
                                            <span>{edu.degree}</span>
                                            {edu.cgpa && <span> | CGPA: {edu.cgpa}</span>}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="preview-section">
                                <h3 className="section-title">Experience</h3>
                                {formData.experience.map((exp, idx) => (
                                    <div key={idx} className="preview-item">
                                        <div className="preview-item-header">
                                            <strong>{exp.company || 'Company'}</strong>
                                            <span>{exp.duration}</span>
                                        </div>
                                        <em>{exp.role}</em>
                                        <p>{exp.description}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="preview-section">
                                <h3 className="section-title">Projects</h3>
                                {formData.projects.map((proj, idx) => (
                                    <div key={idx} className="preview-item">
                                        <div className="preview-item-header">
                                            <strong>{proj.title || 'Project Title'}</strong>
                                            {proj.link && <span>{proj.link}</span>}
                                        </div>
                                        <p>{proj.description}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="preview-section">
                                <h3 className="section-title">Technical Skills</h3>
                                <div className="preview-skills">
                                    {formData.skills.filter(s => s.trim()).join(', ')}
                                </div>
                            </div>

                            {formData.certifications.some(c => c.name) && (
                                <div className="preview-section">
                                    <h3 className="section-title">Certifications</h3>
                                    {formData.certifications.map((cert, idx) => (
                                        cert.name && (
                                            <div key={idx} className="preview-item-header">
                                                <span>{cert.name} - {cert.issuer}</span>
                                                <span>{cert.year}</span>
                                            </div>
                                        )
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </motion.div>
    );
};

export default ResumeBuilder;
