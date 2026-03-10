import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import PerformanceChart from '../common/PerformanceChart';
import { motion } from 'framer-motion';
import './Profile.css';

const Profile = () => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    department: '',
    year: '',
    cgpa: '',
    phone: '',
    address: '',
    skills: '',
  });
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const res = await api.get(`/students/${user.id}`);
      const student = res.data;
      setFormData({
        name: student.name || '',
        department: student.department || '',
        year: student.year || '',
        cgpa: student.cgpa || '',
        phone: student.phone || '',
        address: student.address || '',
        skills: student.skills?.join(', ') || '',
      });
      setResume(student.resume);
    } catch (error) {
      toast.error('Failed to fetch profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const skillsArray = formData.skills
      .split(',')
      .map((skill) => skill.trim())
      .filter((skill) => skill);

    try {
      await api.put(`/students/${user.id}`, {
        ...formData,
        year: parseInt(formData.year),
        cgpa: parseFloat(formData.cgpa),
        skills: skillsArray,
      });
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      handleResumeUpload(file);
    }
  };

  const handleResumeUpload = async (file) => {
    setUploading(true);
    const formData = new FormData();
    formData.append('resume', file);

    try {
      const res = await api.post(`/students/${user.id}/resume`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setResume(res.data.resume);
      toast.success('Resume uploaded successfully!');
    } catch (error) {
      toast.error('Failed to upload resume');
    } finally {
      setUploading(false);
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
      <div className="profile">
        <h1>My Profile</h1>
        <div className="profile-content">
          <div className="profile-form-card">
            <h2>Update Profile</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Name</label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input
                  type="text"
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label>Year</label>
                <select name="year" value={formData.year} onChange={handleChange} required>
                  <option value="">Select Year</option>
                  <option value="1">1</option>
                  <option value="2">2</option>
                  <option value="3">3</option>
                  <option value="4">4</option>
                </select>
              </div>
              <div className="form-group">
                <label>CGPA</label>
                <input
                  type="number"
                  name="cgpa"
                  value={formData.cgpa}
                  onChange={handleChange}
                  required
                  min="0"
                  max="10"
                  step="0.01"
                />
              </div>
              <div className="form-group">
                <label>Phone</label>
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <textarea
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  rows="3"
                />
              </div>
              <div className="form-group">
                <label>Skills (comma-separated)</label>
                <input
                  type="text"
                  name="skills"
                  value={formData.skills}
                  onChange={handleChange}
                  placeholder="JavaScript, Python, React"
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </form>
          </div>

          <div className="resume-upload-card">
            <h2>Resume Upload</h2>
            {resume ? (
              <div className="resume-info">
                <p>Resume uploaded: {resume.split('/').pop()}</p>
                <a
                  href={`http://localhost:5000/${resume}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                >
                  View Resume
                </a>
              </div>
            ) : (
              <p>No resume uploaded</p>
            )}
            <div className="file-upload">
              <input
                type="file"
                id="resume-upload"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                disabled={uploading}
                style={{ display: 'none' }}
              />
              <label htmlFor="resume-upload" className="btn btn-secondary">
                {uploading ? 'Uploading...' : 'Upload Resume'}
              </label>
              <p className="file-hint">Accepted formats: PDF, DOC, DOCX (Max 5MB)</p>
            </div>

            <div className="profile-chart-section" style={{ marginTop: '2rem' }}>
              <h3 style={{ marginBottom: '1rem', textAlign: 'center' }}>Career Readiness</h3>
              <PerformanceChart
                scores={{
                  resume: resume ? 85 : 0,
                  aptitude: formData.cgpa * 10 || 0,
                  interview: 70,
                  technical: formData.skills ? 80 : 40,
                  softSkills: 60
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Profile;

