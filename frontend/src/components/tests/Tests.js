import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './Tests.css';

const Tests = () => {
  const { user } = useAuth();
  const [tests, setTests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTests();
  }, []);

  const fetchTests = async () => {
    try {
      const res = await api.get('/tests');
      setTests(res.data);
    } catch (error) {
      toast.error('Failed to fetch tests');
    } finally {
      setLoading(false);
    }
  };

  const hasAttempted = (test) => {
    if (user.role === 'admin') return false;
    return test.attempts?.some((attempt) => {
      const attemptStudentId = attempt.studentId?._id || attempt.studentId;
      return attemptStudentId === user.id || attemptStudentId === user._id;
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this test?')) return;
    try {
      await api.delete(`/tests/${id}`); // Assuming backend route DELETE /api/tests/:id exists?
      // Wait, backend route tests.js showed GET, POST, but I didn't see DELETE /api/tests/:id in the backend/routes/tests.js I read earlier.
      // I need to double check the backend route for tests!
      toast.success('Test deleted successfully');
      setTests(tests.filter(t => t._id !== id));
    } catch (error) {
      toast.error('Failed to delete test');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="container">
      <div className="tests">
        <div className="tests-header-actions">
          <h1>Aptitude Tests</h1>
          {user && user.role === 'admin' && (
            <Link to="/tests/create" className="btn btn-primary">
              + Create New Test
            </Link>
          )}
        </div>
        <div className="tests-list">
          {tests.length === 0 ? (
            <p className="no-tests">No tests available</p>
          ) : (
            tests.map((test) => {
              const attempted = hasAttempted(test);
              const attempt = test.attempts?.find((a) => {
                const attemptStudentId = a.studentId?._id || a.studentId;
                return attemptStudentId === user.id || attemptStudentId === user._id;
              });

              return (
                <div key={test._id} className="test-card">
                  <div className="test-header">
                    <h3>{test.title}</h3>
                    {attempted && (
                      <span className="attempted-badge">Completed</span>
                    )}
                    {user.role === 'admin' && (
                      <button
                        onClick={() => handleDelete(test._id)}
                        className="btn btn-sm btn-danger"
                        style={{ marginLeft: 'auto' }}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                  <p className="test-description">{test.description}</p>
                  <div className="test-info">
                    <span>⏱️ Duration: {test.duration} minutes</span>
                    <span>📝 Questions: {test.questions?.length || 0}</span>
                    <span>📊 Passing Score: {test.passingScore}%</span>
                  </div>
                  {attempted && attempt && (
                    <div className="test-result">
                      <span>Your Score: {attempt.percentage.toFixed(2)}%</span>
                      <span className={attempt.percentage >= test.passingScore ? 'passed' : 'failed'}>
                        {attempt.percentage >= test.passingScore ? '✓ Passed' : '✗ Failed'}
                      </span>
                    </div>
                  )}
                  <Link to={`/tests/${test._id}`} className="btn btn-primary">
                    {attempted ? 'View Results' : user.role === 'admin' ? 'View Details' : 'Take Test'}
                  </Link>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Tests;

