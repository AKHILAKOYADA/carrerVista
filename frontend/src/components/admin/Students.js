import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './Students.css';

const Students = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchStudents();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await api.get('/students');
            setStudents(res.data);
        } catch (error) {
            toast.error('Failed to fetch students');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this student? This action cannot be undone.')) {
            return;
        }

        try {
            await api.delete(`/students/${id}`);
            toast.success('Student deleted successfully');
            setStudents(students.filter(student => student._id !== id));
        } catch (error) {
            toast.error('Failed to delete student');
        }
    };

    const filteredStudents = students.filter(student =>
        student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (student.studentId && student.studentId.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (student.department && student.department.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    if (loading) {
        return <div className="loading">Loading...</div>;
    }

    return (
        <div className="container">
            <div className="students-manager">
                <div className="students-header">
                    <h1>Manage Students</h1>
                    <div className="search-box">
                        <input
                            type="text"
                            placeholder="Search by name, email, ID..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                <div className="table-responsive">
                    <table className="students-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>ID</th>
                                <th>Department</th>
                                <th>Year</th>
                                <th>CGPA</th>
                                <th>Score</th>
                                <th>Prob.</th>
                                <th>Resume</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.length === 0 ? (
                                <tr>
                                    <td colSpan="9" className="text-center">No students found</td>
                                </tr>
                            ) : (
                                filteredStudents.map((student) => (
                                    <tr key={student._id}>
                                        <td>
                                            <div className="student-name">
                                                <strong>{student.name}</strong>
                                                <span>{student.email}</span>
                                            </div>
                                        </td>
                                        <td>{student.studentId || 'N/A'}</td>
                                        <td>{student.department || 'N/A'}</td>
                                        <td>{student.year || 'N/A'}</td>
                                        <td>{student.cgpa || 'N/A'}</td>
                                        <td>{student.aptitudeScore || 0}%</td>
                                        <td>
                                            <span className={`prob-badge ${student.placementProbability >= 80 ? 'high' :
                                                    student.placementProbability >= 50 ? 'medium' : 'low'
                                                }`}>
                                                {(student.placementProbability || 0).toFixed(1)}%
                                            </span>
                                        </td>
                                        <td>
                                            {student.resume ? (
                                                <a href={`http://localhost:5000/${student.resume}`} target="_blank" rel="noopener noreferrer" className="btn-link">
                                                    View
                                                </a>
                                            ) : (
                                                <span className="text-muted">None</span>
                                            )}
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => handleDelete(student._id)}
                                                className="btn btn-sm btn-danger"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default Students;
