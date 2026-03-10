const express = require('express');
const Job = require('../models/Job');
const Student = require('../models/Student');
const { auth, adminAuth, recruiterOrAdminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/jobs
// @desc    Get all jobs
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const { status, companyId } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (companyId) filter.companyId = companyId;

    const jobs = await Job.find(filter)
      .populate('companyId', 'name email location industry')
      .populate('postedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(jobs);
  } catch (error) {
    console.error('Get jobs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/jobs/:id
// @desc    Get job by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('companyId', 'name email location industry description')
      .populate('postedBy', 'name email')
      .populate('applications.studentId', 'name email studentId department cgpa aptitudeScore');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Get job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/jobs
// @desc    Create a new job
// @access  Private/Admin/Recruiter
router.post('/', recruiterOrAdminAuth, async (req, res) => {
  try {
    const {
      title,
      companyName,
      description,
      requirements,
      salary,
      jobType,
      location,
      deadline,
      interviewQuestions,
      screeningRounds,
    } = req.body;

    // Find or Create Company dynamically
    const Company = require('../models/Company');
    let company = await Company.findOne({ name: { $regex: new RegExp(`^${companyName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') } });

    if (!company) {
      // Create a basic company entry if it doesn't exist
      company = new Company({
        name: companyName,
        email: `contact@${companyName.replace(/\s+/g, '').toLowerCase()}.com`, // Dummy email
        location: location || 'Not Specified',
        industry: 'Technology', // Default
        description: 'Auto-generated company profile'
      });
      await company.save();
    }

    const job = new Job({
      title,
      companyId: company._id, // Link to the found/created company

      description,
      requirements: requirements || {},
      salary: salary || {},
      jobType: jobType || 'full-time',
      location,
      deadline,
      postedBy: req.user.id,
      recruiterId: req.user.role === 'recruiter' ? req.user.id : undefined,
      status: 'active',
      interviewQuestions: interviewQuestions || [],
      screeningRounds: screeningRounds || [],
    });

    await job.save();
    await job.populate('companyId', 'name email');
    await job.populate('postedBy', 'name email');

    res.status(201).json(job);
  } catch (error) {
    console.error('Create job error:', error.message);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/jobs/:id
// @desc    Update job
// @access  Private/Admin/Recruiter
router.put('/:id', recruiterOrAdminAuth, async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    )
      .populate('companyId', 'name email')
      .populate('postedBy', 'name email');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    res.json(job);
  } catch (error) {
    console.error('Update job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/jobs/:id
// @desc    Delete job
// @access  Private/Admin/Recruiter
router.delete('/:id', recruiterOrAdminAuth, async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    console.error('Delete job error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/jobs/:id/apply
// @desc    Apply for a job
// @access  Private
router.post('/:id/apply', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    if (job.status !== 'active') {
      return res.status(400).json({ message: 'Job is not active' });
    }

    // Check if already applied
    const alreadyApplied = job.applications.some(
      (app) => app.studentId.toString() === req.user._id.toString()
    );

    if (alreadyApplied) {
      return res.status(400).json({ message: 'Already applied for this job' });
    }

    // Check eligibility
    const student = await Student.findById(req.user._id);
    const { minCGPA, minAptitudeScore, requiredSkills, eligibleDepartments } = job.requirements;

    const { resumeScore, aptitudeScore, interviewScore, interviewAnswers } = req.body;

    if (minCGPA && student.cgpa < minCGPA) {
      return res.status(400).json({ message: 'CGPA requirement not met' });
    }

    // Use the aptitudeScore from the AI assessment if provided, otherwise fallback to student profile
    const finalAptitudeScore = aptitudeScore !== undefined ? aptitudeScore : student.aptitudeScore;

    if (minAptitudeScore && finalAptitudeScore < minAptitudeScore) {
      return res.status(400).json({ message: 'Aptitude score requirement not met' });
    }

    if (eligibleDepartments && eligibleDepartments.length > 0) {
      if (!eligibleDepartments.includes(student.department)) {
        return res.status(400).json({ message: 'Department not eligible' });
      }
    }

    // Check already applied logic (keep existing)
    // ...

    // Check eligibility (keep existing)
    // ...

    let totalScore = 0;

    // If scores are provided (from the new Placement Process), store them
    const newApplication = {
      studentId: req.user._id,
      status: 'pending',
    };

    if (resumeScore !== undefined) {
      newApplication.scores = {
        resumeScore: parseInt(resumeScore) || 0,
        aptitudeScore: parseInt(aptitudeScore) || 0,
        interviewScore: parseInt(interviewScore) || 0,
        totalScore: (parseInt(resumeScore) || 0) + (parseInt(aptitudeScore) || 0) + (parseInt(interviewScore) || 0),
      };
      newApplication.interviewAnswers = interviewAnswers || [];
    }

    // Add application
    job.applications.push(newApplication);

    // Also add to student's applications
    student.applications.push({
      jobId: job._id,
      status: 'pending',
      appliedAt: new Date(),
    });

    await job.save();
    await student.save();

    res.status(201).json({ message: 'Application submitted successfully', scores: newApplication.scores });
  } catch (error) {
    console.error('Apply job error:', error);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// @route   PUT /api/jobs/:id/applications/:applicationId
// @desc    Update application status (Admin/Recruiter)
// @access  Private/Admin/Recruiter
router.put('/:id/applications/:applicationId', recruiterOrAdminAuth, async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'shortlisted', 'rejected', 'selected'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const application = job.applications.id(req.params.applicationId);
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    application.status = status;
    await job.save();

    // Update student's application status
    const student = await Student.findById(application.studentId);
    if (student) {
      const studentApp = student.applications.find(
        (app) => app.jobId.toString() === job._id.toString()
      );
      if (studentApp) {
        studentApp.status = status;
        await student.save();
      }
    }

    // Emit notification via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(application.studentId.toString()).emit('notification', {
        type: 'APPLICATION_STATUS_UPDATE',
        jobTitle: job.title,
        status: status,
        message: `Your application status for ${job.title} has been updated to ${status}.`
      });
    }

    res.json({ message: 'Application status updated successfully' });
  } catch (error) {
    console.error('Update application error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/jobs/:id/generate-assessment
// @desc    Generate AI assessment questions
// @access  Private
router.post('/:id/generate-assessment', auth, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const mlApiUrl = process.env.ML_API_URL || 'http://localhost:5001';

    // Call ML Service
    const axios = require('axios');
    const response = await axios.post(`${mlApiUrl}/api/generate-questions`, {
      title: job.title,
      skills: job.requirements.requiredSkills
    });

    res.json(response.data);
  } catch (error) {
    console.error('AI Generation error:', error.message);
    if (error.response) {
      console.error('ML Service response:', error.response.data);
    }
    // Fallback if ML fails
    res.json({
      aptitude: [
        { q: 'Logical Reasoning Q1', options: ['A', 'B', 'C', 'D'], answer: 0 }
      ],
      interview: [
        { q: 'Why do you want this job?' },
        { q: 'Tell me about a challenge you faced.' }
      ]
    });
  }
});


module.exports = router;

