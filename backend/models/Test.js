const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  question: {
    type: String,
    required: true,
  },
  options: {
    type: [String],
    required: true,
  },
  correctAnswer: {
    type: Number,
    required: true,
    min: 0,
  },
  marks: {
    type: Number,
    default: 1,
  },
});

const testSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    trim: true,
  },
  questions: [questionSchema],
  duration: {
    type: Number,
    required: true,
    default: 60,
  },
  totalMarks: {
    type: Number,
    default: 0,
  },
  passingScore: {
    type: Number,
    default: 50,
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  attempts: [
    {
      studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
      },
      score: Number,
      totalMarks: Number,
      percentage: Number,
      answers: [
        {
          questionIndex: Number,
          selectedAnswer: Number,
          isCorrect: Boolean,
        },
      ],
      startedAt: Date,
      submittedAt: Date,
    },
  ],
}, {
  timestamps: true,
});

module.exports = mongoose.model('Test', testSchema);

