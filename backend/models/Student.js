const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  emailVerified: {
    type: Boolean,
    default: false,
  },
  password: {
    type: String,
    required: true,
    minlength: 6,
  },
  studentId: {
    type: String,
    required: function () { return this.role === 'student'; },
    unique: true,
    sparse: true,
    trim: true,
  },
  department: {
    type: String,
    required: function () { return this.role === 'student'; },
    trim: true,
  },
  year: {
    type: Number,
    required: function () { return this.role === 'student'; },
    min: 1,
    max: 4,
  },
  cgpa: {
    type: Number,
    required: function () { return this.role === 'student'; },
    min: 0,
    max: 10,
  },
  skills: {
    type: [String],
    default: [],
  },
  resume: {
    type: String,
    default: null,
  },
  phone: {
    type: String,
    trim: true,
  },
  address: {
    type: String,
    trim: true,
  },
  aptitudeScore: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  placementProbability: {
    type: Number,
    default: 0,
    min: 0,
    max: 100,
  },
  applications: [
    {
      jobId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Job',
      },
      status: {
        type: String,
        enum: ['pending', 'shortlisted', 'rejected', 'selected'],
        default: 'pending',
      },
      appliedAt: {
        type: Date,
        default: Date.now,
      },
    },
  ],
  companyId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Company',
    required: function () { return this.role === 'recruiter'; },
  },
  role: {
    type: String,
    enum: ['student', 'admin', 'recruiter'],
    default: 'student',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Student', studentSchema);

