const express = require('express');
const router = express.Router();
const Interview = require('../models/Interview');
const { auth } = require('../middleware/auth');

// Question database
const APTITUDE_QUESTIONS = [
    {
        id: 1,
        question: 'What is the square root of 144?',
        type: 'aptitude',
        category: 'mathematics',
    },
    {
        id: 2,
        question: 'If you have 5 apples and add 3 more, how many do you have in total?',
        type: 'aptitude',
        category: 'mathematics',
    },
    {
        id: 3,
        question: 'What is 15% of 200?',
        type: 'aptitude',
        category: 'mathematics',
    },
    {
        id: 4,
        question: 'Complete the series: 2, 4, 6, 8, ?',
        type: 'aptitude',
        category: 'logic',
    },
    {
        id: 5,
        question: 'What comes next in the series: 1, 4, 9, 16, ?',
        type: 'aptitude',
        category: 'logic',
    },
    {
        id: 6,
        question: 'If A = 25 and B = 9, what is A + B?',
        type: 'aptitude',
        category: 'mathematics',
    },
    {
        id: 7,
        question: 'How many sides does a hexagon have?',
        type: 'aptitude',
        category: 'geometry',
    },
    {
        id: 8,
        question: 'What is the next prime number after 17?',
        type: 'aptitude',
        category: 'mathematics',
    },
    {
        id: 9,
        question: 'If a train travels 60 km in 1 hour, what is its speed?',
        type: 'aptitude',
        category: 'physics',
    },
    {
        id: 10,
        question: 'What is the average of 10, 20, and 30?',
        type: 'aptitude',
        category: 'mathematics',
    },
];

const INTERVIEW_QUESTIONS = [
    {
        id: 11,
        question: 'Tell me about yourself and your educational background.',
        type: 'hr',
        category: 'personal',
    },
    {
        id: 12,
        question: 'What are your strengths and how can they contribute to this company?',
        type: 'hr',
        category: 'behavioral',
    },
    {
        id: 13,
        question: 'Tell me about a challenging situation you faced and how you overcame it.',
        type: 'behavioral',
        category: 'situational',
    },
    {
        id: 14,
        question: 'Why do you want to join our company?',
        type: 'hr',
        category: 'motivation',
    },
    {
        id: 15,
        question: 'Describe a time when you worked in a team. What was your role?',
        type: 'behavioral',
        category: 'teamwork',
    },
    {
        id: 16,
        question: 'What programming language are you most comfortable with and why?',
        type: 'technical',
        category: 'technical',
    },
    {
        id: 17,
        question: 'Explain the difference between an array and a linked list.',
        type: 'technical',
        category: 'data-structures',
    },
    {
        id: 18,
        question: 'What is your expected salary range?',
        type: 'hr',
        category: 'compensation',
    },
    {
        id: 19,
        question: 'Describe your ideal work environment.',
        type: 'hr',
        category: 'personal',
    },
    {
        id: 20,
        question: 'What are your career goals for the next 5 years?',
        type: 'hr',
        category: 'personal',
    },
];

// Get all available questions (for displaying to student)
router.get('/questions/aptitude', (req, res) => {
    try {
        // Return only question text and ID for students (not answers)
        const questions = APTITUDE_QUESTIONS.map((q) => ({
            id: q.id,
            question: q.question,
            type: q.type,
            category: q.category,
        }));
        res.json({ questions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

router.get('/questions/interview', (req, res) => {
    try {
        const questions = INTERVIEW_QUESTIONS.map((q) => ({
            id: q.id,
            question: q.question,
            type: q.type,
            category: q.category,
        }));
        res.json({ questions });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Get both aptitude and interview questions
router.get('/questions/all', (req, res) => {
    try {
        const aptitude = APTITUDE_QUESTIONS.map((q) => ({
            id: q.id,
            question: q.question,
            type: q.type,
            category: q.category,
        }));
        const interview = INTERVIEW_QUESTIONS.map((q) => ({
            id: q.id,
            question: q.question,
            type: q.type,
            category: q.category,
        }));
        res.json({ aptitude, interview });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Admin: Get all submitted interviews (MUST BE BEFORE /:interviewId ROUTES)
router.get('/admin/all-interviews', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const interviews = await Interview.find({
            status: { $in: ['submitted', 'evaluated'] },
        })
            .populate('studentId', 'name email department')
            .sort({ submittedAt: -1 });

        res.json(interviews);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Save voice response for a question
router.post('/:interviewId/response', auth, async (req, res) => {
    try {
        const { questionId, question, voiceRecording, textResponse, duration } =
            req.body;

        const interview = await Interview.findById(req.params.interviewId);

        if (!interview) {
            return res.status(404).json({ message: 'Interview not found' });
        }

        if (interview.studentId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        // Add or update response
        const existingIndex = interview.responses.findIndex(
            (r) => r.questionId === questionId
        );

        const response = {
            questionId,
            question,
            voiceRecording,
            textResponse,
            duration,
            timestamp: new Date(),
        };

        if (existingIndex > -1) {
            interview.responses[existingIndex] = response;
        } else {
            interview.responses.push(response);
        }

        // Update total duration
        interview.totalDuration = interview.responses.reduce(
            (sum, r) => sum + (r.duration || 0),
            0
        );

        await interview.save();
        res.json(interview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get interview by ID
router.get('/:interviewId', auth, async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.interviewId).populate(
            'studentId',
            'name email'
        );

        if (!interview) {
            return res.status(404).json({ message: 'Interview not found' });
        }

        // Only allow student who created it or admin to view
        if (interview.studentId._id.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        res.json(interview);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Get all interviews for current student
router.get('/', auth, async (req, res) => {
    try {
        const interviews = await Interview.find({
            studentId: req.user.id,
        }).populate('studentId', 'name email');

        res.json(interviews);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Submit interview
router.post('/:interviewId/submit', auth, async (req, res) => {
    try {
        const interview = await Interview.findById(req.params.interviewId);

        if (!interview) {
            return res.status(404).json({ message: 'Interview not found' });
        }

        if (interview.studentId.toString() !== req.user.id) {
            return res.status(403).json({ message: 'Not authorized' });
        }

        if (interview.responses.length === 0) {
            return res.status(400).json({ message: 'No responses recorded' });
        }

        interview.status = 'submitted';
        interview.submittedAt = new Date();

        await interview.save();
        res.json({
            message: 'Interview submitted successfully',
            interview,
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Admin: Add feedback and score
router.post('/:interviewId/evaluate', auth, async (req, res) => {
    try {
        if (req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        const { score, feedback } = req.body;

        const interview = await Interview.findById(req.params.interviewId);

        if (!interview) {
            return res.status(404).json({ message: 'Interview not found' });
        }

        interview.score = score;
        interview.feedback = feedback;
        interview.status = 'evaluated';
        interview.evaluatedBy = req.user.id;
        interview.evaluatedAt = new Date();

        await interview.save();
        res.json({
            message: 'Interview evaluated successfully',
            interview,
        });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
