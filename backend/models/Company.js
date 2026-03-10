const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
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
  description: {
    type: String,
    trim: true,
  },
  website: {
    type: String,
    trim: true,
  },
  location: {
    type: String,
    trim: true,
  },
  industry: {
    type: String,
    trim: true,
  },
  contactPerson: {
    name: String,
    phone: String,
    email: String,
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
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Company', companySchema);

