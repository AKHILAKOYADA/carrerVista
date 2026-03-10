const express = require('express');
const Student = require('../models/Student');
const Job = require('../models/Job');
const Company = require('../models/Company');
const Test = require('../models/Test');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/analytics/overview
// @desc    Get overview analytics
// @access  Private/Admin
router.get('/overview', adminAuth, async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();
    const totalCompanies = await Company.countDocuments();
    const totalJobs = await Job.countDocuments();
    const activeJobs = await Job.countDocuments({ status: 'active' });

    const placedStudents = await Student.countDocuments({
      'applications.status': 'selected',
    });

    const totalApplications = await Job.aggregate([
      { $unwind: '$applications' },
      { $count: 'total' },
    ]);

    res.json({
      totalStudents,
      totalCompanies,
      totalJobs,
      activeJobs,
      placedStudents,
      totalApplications: totalApplications[0]?.total || 0,
    });
  } catch (error) {
    console.error('Get overview analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/students
// @desc    Get student analytics
// @access  Private/Admin
router.get('/students', adminAuth, async (req, res) => {
  try {
    // Department distribution
    const departmentDistribution = await Student.aggregate([
      {
        $group: {
          _id: '$department',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
    ]);

    // CGPA distribution
    const cgpaDistribution = await Student.aggregate([
      {
        $bucket: {
          groupBy: '$cgpa',
          boundaries: [0, 6, 7, 8, 9, 10],
          default: 'other',
          output: {
            count: { $sum: 1 },
          },
        },
      },
    ]);

    // Placement probability distribution
    const probabilityDistribution = await Student.aggregate([
      {
        $bucket: {
          groupBy: '$placementProbability',
          boundaries: [0, 25, 50, 75, 100],
          default: 'other',
          output: {
            count: { $sum: 1 },
          },
        },
      },
    ]);

    // Year-wise distribution
    const yearDistribution = await Student.aggregate([
      {
        $group: {
          _id: '$year',
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    res.json({
      departmentDistribution,
      cgpaDistribution,
      probabilityDistribution,
      yearDistribution,
    });
  } catch (error) {
    console.error('Get student analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/jobs
// @desc    Get job analytics
// @access  Private/Admin
router.get('/jobs', adminAuth, async (req, res) => {
  try {
    // Jobs by status
    const jobsByStatus = await Job.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    // Jobs by company
    const jobsByCompany = await Job.aggregate([
      {
        $group: {
          _id: '$companyId',
          count: { $sum: 1 },
        },
      },
      { $sort: { count: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'companies',
          localField: '_id',
          foreignField: '_id',
          as: 'company',
        },
      },
      { $unwind: '$company' },
      {
        $project: {
          companyName: '$company.name',
          count: 1,
        },
      },
    ]);

    // Applications per job
    const applicationsPerJob = await Job.aggregate([
      {
        $project: {
          title: 1,
          applicationCount: { $size: '$applications' },
        },
      },
      { $sort: { applicationCount: -1 } },
      { $limit: 10 },
    ]);

    // Application status distribution
    const applicationStatusDistribution = await Job.aggregate([
      { $unwind: '$applications' },
      {
        $group: {
          _id: '$applications.status',
          count: { $sum: 1 },
        },
      },
    ]);

    res.json({
      jobsByStatus,
      jobsByCompany,
      applicationsPerJob,
      applicationStatusDistribution,
    });
  } catch (error) {
    console.error('Get job analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/analytics/tests
// @desc    Get test analytics
// @access  Private/Admin
router.get('/tests', adminAuth, async (req, res) => {
  try {
    // Test participation
    const testParticipation = await Test.aggregate([
      {
        $project: {
          title: 1,
          attemptCount: { $size: '$attempts' },
        },
      },
      { $sort: { attemptCount: -1 } },
    ]);

    // Average scores per test
    const averageScores = await Test.aggregate([
      { $unwind: '$attempts' },
      {
        $group: {
          _id: '$_id',
          title: { $first: '$title' },
          avgPercentage: { $avg: '$attempts.percentage' },
          maxPercentage: { $max: '$attempts.percentage' },
          minPercentage: { $min: '$attempts.percentage' },
          attemptCount: { $sum: 1 },
        },
      },
    ]);

    // Pass rate per test
    const passRates = await Test.aggregate([
      { $unwind: '$attempts' },
      {
        $group: {
          _id: '$_id',
          title: { $first: '$title' },
          passingScore: { $first: '$passingScore' },
          passed: {
            $sum: {
              $cond: [{ $gte: ['$attempts.percentage', '$passingScore'] }, 1, 0],
            },
          },
          total: { $sum: 1 },
        },
      },
      {
        $project: {
          title: 1,
          passingScore: 1,
          passed: 1,
          total: 1,
          passRate: { $multiply: [{ $divide: ['$passed', '$total'] }, 100] },
        },
      },
    ]);

    res.json({
      testParticipation,
      averageScores,
      passRates,
    });
  } catch (error) {
    console.error('Get test analytics error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

