const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  requirements: {
    minCGPA: {
      type: Number,
      default: 0,
    },
    minAptitudeScore: {
      type: Number,
      default: 0,
    },
    requiredSkills: {
      type: [String],
      default: [],
    },
    eligibleDepartments: {
      type: [String],
      default: [],
    },
  },
  screeningRounds: [
    {
      name: { type: String, required: true },
      order: { type: Number, required: true },
      status: { type: String, enum: ['active', 'completed'], default: 'active' }
    }
  ],
  salary: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'INR',
    },
  },
  jobType: {
    type: String,
    enum: ['full-time', 'internship', 'contract'],
    default: 'full-time',
  },
  location: {
    type: String,
    trim: true,
  },
  postedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  recruiterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
  },
  postedAt: {
    type: Date,
    default: Date.now,
  },
  deadline: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'closed', 'draft'],
    default: 'active',
  },
  interviewQuestions: {
    type: [String],
    default: [
      "Tell me about yourself.",
      "Why do you want to join this company?",
      "What are your key strengths?"
    ],
  },
  linkedTest: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Test',
  },
  applications: [
    {
      studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
      },
      appliedAt: {
        type: Date,
        default: Date.now,
      },
      status: {
        type: String,
        enum: ['pending', 'shortlisted', 'rejected', 'selected'],
        default: 'pending',
      },
      currentRound: {
        type: Number,
        default: 0, // 0 means initial application, then refers to index in screeningRounds
      },
      scores: {
        resumeScore: { type: Number, default: 0 },
        aptitudeScore: { type: Number, default: 0 },
        interviewScore: { type: Number, default: 0 },
        totalScore: { type: Number, default: 0 },
        roundScores: [
          {
            roundName: String,
            score: Number,
            feedback: String,
            evaluatedAt: { type: Date, default: Date.now }
          }
        ]
      },
      interviewAnswers: [
        {
          question: String,
          answer: String,
        }
      ]
    },
  ],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Job', jobSchema);

