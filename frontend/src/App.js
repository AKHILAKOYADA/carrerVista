import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import Navbar from './components/layout/Navbar';
import Home from './components/layout/Home';
import Login from './components/auth/Login';
import Register from './components/auth/Register';
import ForgotPassword from './components/auth/ForgotPassword';
import Dashboard from './components/dashboard/Dashboard';
import StudentDashboard from './components/student/StudentDashboard';
import AdminDashboard from './components/admin/AdminDashboard';
import Profile from './components/student/Profile';
import ResumeBuilder from './components/student/ResumeBuilder';
import StudentScores from './components/recruiter/StudentScores';
import Jobs from './components/jobs/Jobs';
import JobDetails from './components/jobs/JobDetails';
import JobApplicationProcess from './components/jobs/JobApplicationProcess';
import CreateJob from './components/jobs/CreateJob';
import Tests from './components/tests/Tests';
import TestDetails from './components/tests/TestDetails';
import CreateTest from './components/tests/CreateTest';
import InterviewHistory from './components/tests/InterviewHistory';
import InterviewSession from './components/tests/InterviewSession';
import Students from './components/admin/Students';
import Analytics from './components/admin/Analytics';
import Companies from './components/admin/Companies';
import RecruiterDashboard from './components/recruiter/RecruiterDashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';
import { ThemeProvider } from './context/ThemeContext';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

const RecruiterRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/login" />;
  }

  if (user.role !== 'recruiter' && user.role !== 'admin') {
    return <Navigate to="/dashboard" />;
  }

  return children;
};

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, x: 10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -10 }}
        transition={{ duration: 0.3 }}
      >
        <Routes location={location} key={location.pathname}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route
            path="/dashboard"
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/student"
            element={
              <PrivateRoute>
                <StudentDashboard />
              </PrivateRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboard />
              </AdminRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            }
          />
          <Route
            path="/resume-builder"
            element={
              <PrivateRoute>
                <ResumeBuilder />
              </PrivateRoute>
            }
          />
          <Route
            path="/jobs"
            element={
              <PrivateRoute>
                <Jobs />
              </PrivateRoute>
            }
          />
          <Route
            path="/recruiter"
            element={
              <RecruiterRoute>
                <RecruiterDashboard />
              </RecruiterRoute>
            }
          />
          <Route
            path="/recruiter/scores"
            element={
              <RecruiterRoute>
                <StudentScores />
              </RecruiterRoute>
            }
          />
          <Route
            path="/jobs/create"
            element={
              <RecruiterRoute>
                <CreateJob />
              </RecruiterRoute>
            }
          />
          <Route
            path="/jobs/:id"
            element={
              <PrivateRoute>
                <JobDetails />
              </PrivateRoute>
            }
          />
          <Route
            path="/jobs/:id/apply"
            element={
              <PrivateRoute>
                <JobApplicationProcess />
              </PrivateRoute>
            }
          />
          <Route
            path="/tests"
            element={
              <PrivateRoute>
                <Tests />
              </PrivateRoute>
            }
          />
          <Route
            path="/tests/create"
            element={
              <AdminRoute>
                <CreateTest />
              </AdminRoute>
            }
          />
          <Route
            path="/tests/:id"
            element={
              <PrivateRoute>
                <TestDetails />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/interviews"
            element={
              <PrivateRoute>
                <InterviewHistory />
              </PrivateRoute>
            }
          />
          <Route
            path="/student/interview/:interviewId"
            element={
              <PrivateRoute>
                <InterviewSession />
              </PrivateRoute>
            }
          />
          <Route
            path="/analytics"
            element={
              <AdminRoute>
                <Analytics />
              </AdminRoute>
            }
          />
          <Route
            path="/companies"
            element={
              <AdminRoute>
                <Companies />
              </AdminRoute>
            }
          />
          <Route
            path="/students"
            element={
              <AdminRoute>
                <Students />
              </AdminRoute>
            }
          />
          <Route path="/" element={<Home />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <NotificationProvider>
          <Router>
            <div className="App">
              <Navbar />
              <AnimatedRoutes />
              <ToastContainer position="top-right" autoClose={3000} />
            </div>
          </Router>
        </NotificationProvider>
      </ThemeProvider>
    </AuthProvider>
  );
}

export default App;
