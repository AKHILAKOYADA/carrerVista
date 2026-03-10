import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './Home.css';

const Home = () => {
    const { user } = useAuth();

    return (
        <div className="home-container">
            {/* Hero Section with Background */}
            <section className="home-hero">
                <div className="hero-content">
                    <h1 className="heading-gradient">
                        Launch Your Career <br /> With Confidence
                    </h1>
                    <p className="hero-subtitle">
                        CareerVista is an intelligent campus placement management system powered by AI.
                        Connect with top companies, predict your placement probability, and achieve your career goals.
                    </p>
                    <div className="hero-actions">
                        {user ? (
                            <Link to="/dashboard" className="btn btn-primary">
                                Go to Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link to="/register" className="btn btn-primary">
                                    Get Started
                                </Link>
                                <Link to="/login" className="btn btn-secondary">
                                    Login
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* Features Section */}
            <section className="features-section">
                <div className="section-header">
                    <h2>Why Choose CareerVista?</h2>
                    <p>Everything you need for campus placements, all in one platform</p>
                </div>
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="feature-icon">🤖</div>
                        <h3>AI-Powered Predictions</h3>
                        <p>
                            Advanced Random Forest algorithm analyzes your academic records, skills, and test scores
                            to predict your placement probability with accuracy.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">💼</div>
                        <h3>Smart Job Matching</h3>
                        <p>
                            Get personalized job recommendations based on your profile and skills.
                            Apply to companies and track your applications in real-time.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">📊</div>
                        <h3>Aptitude Tests</h3>
                        <p>
                            Practice with curated aptitude tests and get detailed performance analytics.
                            Improve your skills with targeted feedback and insights.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">📁</div>
                        <h3>Profile Management</h3>
                        <p>
                            Build a professional profile, upload your resume, and showcase your achievements
                            to recruiters from top companies.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">📈</div>
                        <h3>Analytics Dashboard</h3>
                        <p>
                            Track your performance, monitor application status, and analyze placement trends
                            with interactive visualizations.
                        </p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon">🔐</div>
                        <h3>Secure & Private</h3>
                        <p>
                            Your data is secure with JWT authentication and encrypted storage.
                            Only recruiters you choose can view your profile.
                        </p>
                    </div>
                </div>
            </section>

            {/* How It Works Section */}
            <section className="how-it-works">
                <div className="section-header">
                    <h2>How It Works</h2>
                    <p>Simple steps to get started on your placement journey</p>
                </div>
                <div className="steps-container">
                    <div className="step">
                        <div className="step-number">1</div>
                        <h3>Register</h3>
                        <p>Create your account with email verification</p>
                    </div>
                    <div className="step-arrow">→</div>
                    <div className="step">
                        <div className="step-number">2</div>
                        <h3>Build Profile</h3>
                        <p>Add your academic details and upload resume</p>
                    </div>
                    <div className="step-arrow">→</div>
                    <div className="step">
                        <div className="step-number">3</div>
                        <h3>Take Tests</h3>
                        <p>Practice aptitude tests and improve skills</p>
                    </div>
                    <div className="step-arrow">→</div>
                    <div className="step">
                        <div className="step-number">4</div>
                        <h3>Get Placed</h3>
                        <p>Apply to jobs and land your dream company</p>
                    </div>
                </div>
            </section>

            {/* Stats Section */}
            <section className="stats-section">
                <div className="stat-card">
                    <h3>500+</h3>
                    <p>Students Registered</p>
                </div>
                <div className="stat-card">
                    <h3>50+</h3>
                    <p>Companies Partnered</p>
                </div>
                <div className="stat-card">
                    <h3>85%</h3>
                    <p>Placement Success Rate</p>
                </div>
                <div className="stat-card">
                    <h3>100%</h3>
                    <p>Data Secure</p>
                </div>
            </section>

            {/* CTA Section */}
            <section className="cta-section">
                <h2>Ready to Launch Your Career?</h2>
                <p>Join thousands of students already on CareerVista</p>
                {!user && (
                    <div className="cta-actions">
                        <Link to="/register" className="btn btn-primary btn-large">
                            Get Started Now
                        </Link>
                        <Link to="/login" className="btn btn-primary btn-large">
                            Already a Member? Login
                        </Link>
                    </div>
                )}
            </section>
        </div>
    );
};

export default Home;
