const express = require('express');
const multer = require('multer');
const path = require('path');
const axios = require('axios');
const Student = require('../models/Student');
const Job = require('../models/Job');
const { auth, adminAuth } = require('../middleware/auth');
const fs = require('fs');

const router = express.Router();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads/resumes');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  },
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    const allowedTypes = /pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Only PDF and DOC files are allowed'));
    }
  },
});

// @route   GET /api/students
// @desc    Get all students (Admin only)
// @access  Private/Admin
router.get('/', adminAuth, async (req, res) => {
  try {
    const students = await Student.find().select('-password').sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/students/scores
// @desc    Get all student scores (Admin/Recruiter only)
// @access  Private/Admin/Recruiter
const { recruiterOrAdminAuth } = require('../middleware/auth');
router.get('/scores', recruiterOrAdminAuth, async (req, res) => {
  try {
    const students = await Student.find()
      .select('name email studentId department cgpa aptitudeScore placementProbability applications')
      .sort({ cgpa: -1 });
    res.json(students);
  } catch (error) {
    console.error('Get student scores error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/students/:id
// @desc    Get student by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select('-password');
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Only allow students to view their own profile, or admins to view any
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json(student);
  } catch (error) {
    console.error('Get student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/students/:id
// @desc    Update student profile
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    // Only allow students to update their own profile, or admins to update any
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const { name, department, year, cgpa, skills, phone, address } = req.body;

    const updateData = {};
    if (name) updateData.name = name;
    if (department) updateData.department = department;
    if (year) updateData.year = year;
    if (cgpa) updateData.cgpa = cgpa;
    if (skills) updateData.skills = skills;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;

    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { $set: updateData },
      { new: true, runValidators: true }
    ).select('-password');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json(student);
  } catch (error) {
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/students/:id/resume
// @desc    Upload resume
// @access  Private
router.post('/:id/resume', auth, upload.single('resume'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    // Only allow students to upload their own resume, or admins to upload any
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Store relative path from backend root
    const relativePath = path.relative(path.join(__dirname, '..'), req.file.path);
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      { resume: relativePath.replace(/\\/g, '/') }, // Normalize path separators
      { new: true }
    ).select('-password');

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.json({ message: 'Resume uploaded successfully', resume: student.resume });
  } catch (error) {
    console.error('Upload resume error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/students/:id/predict
// @desc    Get placement probability prediction
// @access  Private
router.post('/:id/predict', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Only allow students to predict their own probability, or admins to predict any
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Prepare data for ML model
    const mlData = {
      cgpa: student.cgpa,
      aptitudeScore: student.aptitudeScore || 0,
      year: student.year,
      skillsCount: student.skills.length,
      applicationsCount: student.applications.length,
    };

    try {
      // Call ML API
      const mlApiUrl = process.env.ML_API_URL || 'http://localhost:5001';
      const response = await axios.post(`${mlApiUrl}/api/predict`, mlData);

      // Update student's placement probability
      student.placementProbability = response.data.probability;
      await student.save();

      res.json({
        probability: response.data.probability,
        message: 'Prediction generated successfully',
      });
    } catch (mlError) {
      console.error('ML API error:', mlError);
      res.status(500).json({
        message: 'ML service unavailable',
        error: mlError.message,
      });
    }
  } catch (error) {
    console.error('Predict error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/students/:id/applications
// @desc    Get student's job applications
// @access  Private
router.get('/:id/applications', auth, async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Only allow students to view their own applications, or admins to view any
    if (req.user.role !== 'admin' && req.user._id.toString() !== req.params.id) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const applications = await Job.find({
      'applications.studentId': student._id,
    }).populate('companyId', 'name email');

    res.json(applications);
  } catch (error) {
    console.error('Get applications error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/students/:id
// @desc    Delete student
// @access  Private/Admin
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }
    res.json({ message: 'Student deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

