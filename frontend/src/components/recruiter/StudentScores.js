import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import { motion } from 'framer-motion';
import './StudentScores.css';

const StudentScores = () => {
    const [students, setStudents] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetchScores();
    }, []);

    const fetchScores = async () => {
        try {
            const res = await api.get('/students/scores');
            setStudents(res.data);
        } catch (error) {
            toast.error('Failed to fetch student scores');
        } finally {
            setLoading(false);
        }
    };

    const filteredStudents = students.filter(s =>
        s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.studentId?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        s.department.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) return <div className="loading-container">Loading Student Data...</div>;

    return (
        <motion.div
            className="student-scores-container container"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <div className="scores-header">
                <h1>Student Performance Overview</h1>
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Search by name, ID or department..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            <div className="table-card">
                <div className="table-responsive">
                    <table className="scores-table">
                        <thead>
                            <tr>
                                <th>Student ID</th>
                                <th>Name</th>
                                <th>Department</th>
                                <th>CGPA</th>
                                <th>Aptitude</th>
                                <th>Plac. Prob.</th>
                                <th>Apps</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredStudents.map(student => (
                                <tr key={student._id}>
                                    <td>{student.studentId || 'N/A'}</td>
                                    <td>
                                        <div className="student-name">
                                            <strong>{student.name}</strong>
                                            <span>{student.email}</span>
                                        </div>
                                    </td>
                                    <td>{student.department}</td>
                                    <td>{student.cgpa}</td>
                                    <td>
                                        <div className="score-pill">
                                            {student.aptitudeScore || 0}%
                                        </div>
                                    </td>
                                    <td>
                                        <div className={`prob-badge ${student.placementProbability > 70 ? 'high' : student.placementProbability > 40 ? 'med' : 'low'}`}>
                                            {student.placementProbability || 0}%
                                        </div>
                                    </td>
                                    <td>{student.applications?.length || 0}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </motion.div>
    );
};

export default StudentScores;
