import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './Auth.css';

const Register = () => {
  const initialForm = {
    name: '',
    email: '',
    password: '',
    studentId: '',
    department: '',
    year: '',
    cgpa: '',
    phone: '',
    skills: '',
    role: 'student',
    companyId: '',
  };
  const [formData, setFormData] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [otp, setOtp] = useState('');
  const [companies, setCompanies] = useState([]);
  const [message, setMessage] = useState('');

  const { register, sendOTP, verifyOTP } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  // step1: send OTP
  const handleSendOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    const { email } = formData;
    const res = await sendOTP(email);
    if (res.success) {
      toast.info('OTP sent to your email');
      setStep(2);
    } else {
      toast.error(res.message);
    }
    setLoading(false);
  };

  // step2: verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    const res = await verifyOTP(formData.email, otp);
    if (res.success) {
      toast.success('Email verified');
      setStep(3);
    } else {
      toast.error(res.message);
    }
    setLoading(false);
  };

  // final submit after OTP verified
  const fetchCompanies = async () => {
    try {
      const res = await api.get('/companies/public');
      setCompanies(res.data);
    } catch (error) {
      console.error('Failed to fetch companies');
    }
  };

  React.useEffect(() => {
    fetchCompanies();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    let userData = {
      ...formData,
    };

    if (formData.role === 'student') {
      const skillsArray = formData.skills
        .split(',')
        .map((skill) => skill.trim())
        .filter((skill) => skill);

      userData = {
        ...userData,
        year: parseInt(formData.year),
        cgpa: parseFloat(formData.cgpa),
        skills: skillsArray,
      };
    } else {
      // Recruiter specific fields
      userData = {
        ...userData,
        companyId: formData.companyId
      };
      // remove student specific fields to be clean
      delete userData.studentId;
      delete userData.department;
      delete userData.year;
      delete userData.cgpa;
      delete userData.skills;
    }

    const result = await register(userData);

    if (result.success) {
      toast.success('Registration successful!');
      navigate('/dashboard');
    } else {
      toast.error(result.message || 'Registration failed');
    }

    setLoading(false);
  };

  return (
    <div className="auth-container">
      <Link to="/" className="auth-home-btn">← Back to Home</Link>
      <div className="auth-card">
        <h2>Register for <span className="brand">CareerVista</span></h2>
        {step > 1 && (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: '1rem' }}>
            Step {step} of 3
          </p>
        )}
        {step === 1 && (
          <form onSubmit={handleSendOtp}>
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
              <label>Email</label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
            <div className="form-group">
              <label>Role</label>
              <select name="role" value={formData.role} onChange={handleChange} required>
                <option value="student">Student</option>
                <option value="recruiter">Recruiter</option>
              </select>
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                required
                minLength="6"
              />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? 'Sending OTP...' : 'Next'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <p>An OTP has been sent to <strong>{formData.email}</strong>.</p>
            <div className="form-group">
              <label>Enter OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                required
              />
            </div>
            <button className="btn btn-primary" disabled={loading}>
              {loading ? 'Verifying...' : 'Verify'}
            </button>
            <button
              className="btn btn-secondary"
              type="button"
              onClick={() => setStep(1)}
              style={{ marginLeft: '0.5rem' }}
            >
              Edit Email
            </button>
            <button
              className="btn btn-link"
              type="button"
              onClick={async () => {
                setLoading(true);
                const res = await sendOTP(formData.email);
                setLoading(false);
                toast[res.success ? 'info' : 'error'](res.message || 'Could not resend OTP');
              }}
              style={{ marginLeft: '0.5rem', fontSize: '0.9rem' }}
            >
              Resend OTP
            </button>
          </form>
        )}

        {step === 3 && (
          <form onSubmit={handleSubmit}>
            {formData.role === 'student' ? (
              <>
                <div className="form-group">
                  <label>Student ID</label>
                  <input
                    type="text"
                    name="studentId"
                    value={formData.studentId}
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
                  <label>Skills (comma-separated)</label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    placeholder="JavaScript, Python, React"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="form-group">
                  <label>Company</label>
                  <select name="companyId" value={formData.companyId} onChange={handleChange} required>
                    <option value="">Select Company</option>
                    {companies.map(c => (
                      <option key={c._id} value={c._id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div className="alert alert-info" style={{ fontSize: '0.9rem', marginBottom: '1rem' }}>
                  If your company is not listed, please contact the placement admin.
                </div>
              </>
            )}
            <div className="form-group">
              <label>Phone</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Registering...' : 'Register'}
            </button>
          </form>
        )}
        <p className="auth-link">
          Already have an account? <Link to="/login">Login here</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

