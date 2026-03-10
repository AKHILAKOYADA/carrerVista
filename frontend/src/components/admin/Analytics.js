import React, { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import api from '../../utils/api';
import { toast } from 'react-toastify';
import './Analytics.css';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const Analytics = () => {
  const [studentAnalytics, setStudentAnalytics] = useState(null);
  const [jobAnalytics, setJobAnalytics] = useState(null);
  const [testAnalytics, setTestAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const [students, jobs, tests] = await Promise.all([
        api.get('/analytics/students'),
        api.get('/analytics/jobs'),
        api.get('/analytics/tests'),
      ]);

      setStudentAnalytics(students.data);
      setJobAnalytics(jobs.data);
      setTestAnalytics(tests.data);
    } catch (error) {
      toast.error('Failed to fetch analytics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading analytics...</div>;
  }

  // Department Distribution Chart
  const departmentData = {
    labels: studentAnalytics?.departmentDistribution?.map((d) => d._id) || [],
    datasets: [
      {
        label: 'Students',
        data: studentAnalytics?.departmentDistribution?.map((d) => d.count) || [],
        backgroundColor: 'rgba(54, 162, 235, 0.6)',
        borderColor: 'rgba(54, 162, 235, 1)',
        borderWidth: 1,
      },
    ],
  };

  // CGPA Distribution Chart
  const cgpaData = {
    labels: studentAnalytics?.cgpaDistribution?.map((d) => `${d._id || 'Other'}`) || [],
    datasets: [
      {
        label: 'Students',
        data: studentAnalytics?.cgpaDistribution?.map((d) => d.count) || [],
        backgroundColor: 'rgba(75, 192, 192, 0.6)',
        borderColor: 'rgba(75, 192, 192, 1)',
        borderWidth: 1,
      },
    ],
  };

  // Job Status Chart
  const jobStatusData = {
    labels: jobAnalytics?.jobsByStatus?.map((j) => j._id) || [],
    datasets: [
      {
        label: 'Jobs',
        data: jobAnalytics?.jobsByStatus?.map((j) => j.count) || [],
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
        ],
        borderColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Application Status Distribution
  const applicationStatusData = {
    labels: jobAnalytics?.applicationStatusDistribution?.map((a) => a._id) || [],
    datasets: [
      {
        label: 'Applications',
        data: jobAnalytics?.applicationStatusDistribution?.map((a) => a.count) || [],
        backgroundColor: [
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 99, 132, 0.6)',
        ],
        borderColor: [
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
          'rgba(255, 99, 132, 1)',
        ],
        borderWidth: 1,
      },
    ],
  };

  // Top Companies Chart
  const topCompaniesData = {
    labels: jobAnalytics?.jobsByCompany?.slice(0, 5).map((j) => j.companyName) || [],
    datasets: [
      {
        label: 'Jobs Posted',
        data: jobAnalytics?.jobsByCompany?.slice(0, 5).map((j) => j.count) || [],
        backgroundColor: 'rgba(153, 102, 255, 0.6)',
        borderColor: 'rgba(153, 102, 255, 1)',
        borderWidth: 1,
      },
    ],
  };

  // Year Distribution
  const yearData = {
    labels: studentAnalytics?.yearDistribution?.map((y) => `Year ${y._id}`) || [],
    datasets: [
      {
        label: 'Students',
        data: studentAnalytics?.yearDistribution?.map((y) => y.count) || [],
        backgroundColor: 'rgba(255, 159, 64, 0.6)',
        borderColor: 'rgba(255, 159, 64, 1)',
        borderWidth: 1,
      },
    ],
  };

  return (
    <div className="container">
      <div className="analytics">
        <h1>Analytics Dashboard</h1>
        <div className="analytics-grid">
          <div className="chart-card">
            <h2>Department Distribution</h2>
            <Bar data={departmentData} options={{ responsive: true }} />
          </div>
          <div className="chart-card">
            <h2>CGPA Distribution</h2>
            <Bar data={cgpaData} options={{ responsive: true }} />
          </div>
          <div className="chart-card">
            <h2>Year Distribution</h2>
            <Bar data={yearData} options={{ responsive: true }} />
          </div>
          <div className="chart-card">
            <h2>Job Status</h2>
            <Doughnut data={jobStatusData} options={{ responsive: true }} />
          </div>
          <div className="chart-card">
            <h2>Application Status</h2>
            <Doughnut data={applicationStatusData} options={{ responsive: true }} />
          </div>
          <div className="chart-card">
            <h2>Top Companies by Jobs</h2>
            <Bar data={topCompaniesData} options={{ responsive: true, indexAxis: 'y' }} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default Analytics;

