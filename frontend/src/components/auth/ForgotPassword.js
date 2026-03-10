import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import './Auth.css';

const ForgotPassword = () => {
    const [step, setStep] = useState(1); // step 1: email, step 2: OTP, step 3: new password
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const { forgotPassword, resetPassword } = useAuth();
    const navigate = useNavigate();

    const handleSendReset = async (e) => {
        e.preventDefault();
        setLoading(true);

        const result = await forgotPassword(email);
        if (result.success) {
            toast.info('Reset code sent to your email');
            setStep(2);
        } else {
            toast.error(result.message);
        }
        setLoading(false);
    };

    const handleVerifyCode = (e) => {
        e.preventDefault();
        if (!code) {
            toast.error('Please enter the reset code');
            return;
        }
        setStep(3);
    };

    const handleResetPassword = async (e) => {
        e.preventDefault();

        if (!newPassword || !confirmPassword) {
            toast.error('Please fill in all fields');
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (newPassword.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        const result = await resetPassword(email, code, newPassword);

        if (result.success) {
            toast.success('Password reset successful!');
            navigate('/login');
        } else {
            toast.error(result.message);
        }
        setLoading(false);
    };

    return (
        <div className="auth-container">
            <Link to="/" className="auth-home-btn">← Back to Home</Link>
            <div className="auth-card">
                <h2>Reset Your Password</h2>

                {step === 1 && (
                    <form onSubmit={handleSendReset}>
                        <p className="step-info">Step 1 of 3: Enter your email address</p>
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your registered email"
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Sending...' : 'Send Reset Code'}
                        </button>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={handleVerifyCode}>
                        <p className="step-info">Step 2 of 3: Enter the reset code from your email</p>
                        <div className="form-group">
                            <label>Reset Code</label>
                            <input
                                type="text"
                                value={code}
                                onChange={(e) => setCode(e.target.value)}
                                placeholder="Enter 6-digit code"
                                maxLength="6"
                                required
                            />
                        </div>
                        <p className="email-hint">Code sent to: <strong>{email}</strong></p>
                        <button type="submit" className="btn btn-primary">
                            Verify Code
                        </button>
                    </form>
                )}

                {step === 3 && (
                    <form onSubmit={handleResetPassword}>
                        <p className="step-info">Step 3 of 3: Create a new password</p>
                        <div className="form-group">
                            <label>New Password</label>
                            <input
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password (min 6 characters)"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label>Confirm Password</label>
                            <input
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                required
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Resetting...' : 'Reset Password'}
                        </button>
                    </form>
                )}

                <div className="auth-links">
                    <Link to="/login" className="back-link">
                        ← Back to Login
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default ForgotPassword;
