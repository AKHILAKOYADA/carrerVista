const express = require('express');
const Test = require('../models/Test');
const Student = require('../models/Student');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/tests
// @desc    Get all tests
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const tests = await Test.find({ isActive: true })
      .populate('createdBy', 'name email')
      .select('-questions')
      .sort({ createdAt: -1 });

    res.json(tests);
  } catch (error) {
    console.error('Get tests error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tests/:id
// @desc    Get test by ID (without correct answers for students)
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id).populate('createdBy', 'name email');

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // For students, hide correct answers; admins can see them
    if (req.user.role !== 'admin') {
      const testWithoutAnswers = test.toObject();
      testWithoutAnswers.questions = test.questions.map((q) => ({
        question: q.question,
        options: q.options,
        marks: q.marks,
      }));
      return res.json(testWithoutAnswers);
    }

    res.json(test);
  } catch (error) {
    console.error('Get test error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tests
// @desc    Create a new test
// @access  Private/Admin
router.post('/', adminAuth, async (req, res) => {
  try {
    const { title, description, questions, duration, passingScore } = req.body;

    // Calculate total marks
    const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);

    const test = new Test({
      title,
      description,
      questions,
      duration: duration || 60,
      totalMarks,
      passingScore: passingScore || 50,
      createdBy: req.user.id,
      isActive: true,
    });

    await test.save();
    res.status(201).json(test);
  } catch (error) {
    console.error('Create test error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   POST /api/tests/:id/submit
// @desc    Submit test answers
// @access  Private
router.post('/:id/submit', auth, async (req, res) => {
  try {
    const { answers, startedAt } = req.body;

    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    if (!test.isActive) {
      return res.status(400).json({ message: 'Test is not active' });
    }

    // Check if already attempted
    const alreadyAttempted = test.attempts.some(
      (attempt) => attempt.studentId.toString() === req.user._id.toString()
    );

    if (alreadyAttempted) {
      return res.status(400).json({ message: 'Test already attempted' });
    }

    // Calculate score
    let score = 0;
    const answerDetails = [];

    test.questions.forEach((question, index) => {
      const selectedAnswer = answers[index];
      const isCorrect = selectedAnswer === question.correctAnswer;

      if (isCorrect) {
        score += question.marks || 1;
      }

      answerDetails.push({
        questionIndex: index,
        selectedAnswer,
        isCorrect,
      });
    });

    const percentage = (score / test.totalMarks) * 100;

    // Save attempt
    test.attempts.push({
      studentId: req.user._id,
      score,
      totalMarks: test.totalMarks,
      percentage,
      answers: answerDetails,
      startedAt: startedAt ? new Date(startedAt) : new Date(),
      submittedAt: new Date(),
    });

    await test.save();

    // Update student's aptitude score if this is an aptitude test
    const student = await Student.findById(req.user._id);
    if (student) {
      // Update aptitude score (you can customize this logic)
      student.aptitudeScore = Math.max(student.aptitudeScore, percentage);
      await student.save();
    }

    res.json({
      score,
      totalMarks: test.totalMarks,
      percentage,
      passed: percentage >= test.passingScore,
    });
  } catch (error) {
    console.error('Submit test error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   GET /api/tests/:id/results
// @desc    Get test results
// @access  Private
router.get('/:id/results', auth, async (req, res) => {
  try {
    const test = await Test.findById(req.params.id);
    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    // Find user's attempt
    const attempt = test.attempts.find(
      (a) => a.studentId.toString() === req.user._id.toString()
    );

    if (!attempt) {
      return res.status(404).json({ message: 'No attempt found for this test' });
    }

    // For students, only show their own results; admins can see all
    if (req.user.role !== 'admin') {
      return res.json({
        score: attempt.score,
        totalMarks: attempt.totalMarks,
        percentage: attempt.percentage,
        passed: attempt.percentage >= test.passingScore,
        answers: attempt.answers,
        submittedAt: attempt.submittedAt,
      });
    }

    // Admin can see all attempts
    const attemptsWithStudents = await Promise.all(
      test.attempts.map(async (attempt) => {
        const student = await Student.findById(attempt.studentId).select('name email studentId');
        return {
          ...attempt.toObject(),
          student,
        };
      })
    );

    res.json({
      test: {
        title: test.title,
        totalMarks: test.totalMarks,
        passingScore: test.passingScore,
      },
      attempts: attemptsWithStudents,
    });
  } catch (error) {
    console.error('Get test results error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/tests/:id
// @desc    Delete a test
// @access  Private/Admin
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const test = await Test.findByIdAndDelete(req.params.id);

    if (!test) {
      return res.status(404).json({ message: 'Test not found' });
    }

    res.json({ message: 'Test deleted successfully' });
  } catch (error) {
    console.error('Delete test error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tests/generate
// @desc    Generate a test using AI
// @access  Private/Admin
router.post('/generate', adminAuth, async (req, res) => {
  try {
    const { prompt, title, duration, passingScore } = req.body;

    if (!prompt) {
      return res.status(400).json({ message: 'Prompt is required' });
    }

    const mlApiUrl = process.env.ML_API_URL || 'http://localhost:5001';
    const axios = require('axios');

    // Call ML Service to generate questions
    const mlResponse = await axios.post(`${mlApiUrl}/api/generate-questions`, {
      prompt
    });

    const questions = mlResponse.data.aptitude;

    if (!questions || questions.length === 0) {
      return res.status(500).json({ message: 'AI failed to generate questions' });
    }

    // Calculate total marks
    const totalMarks = questions.reduce((sum, q) => sum + (q.marks || 1), 0);

    const test = new Test({
      title: title || `AI Generated: ${prompt.substring(0, 30)}...`,
      description: `Automatically generated test based on: ${prompt}`,
      questions,
      duration: duration || 30,
      totalMarks,
      passingScore: passingScore || 50,
      createdBy: req.user.id,
      isActive: true,
    });

    await test.save();
    res.status(201).json(test);
  } catch (error) {
    console.error('AI Test Generation error:', error.message);
    res.status(500).json({ message: 'Failed to generate AI test', error: error.message });
  }
});

module.exports = router;

