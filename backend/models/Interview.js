const mongoose = require('mongoose');

const interviewResponseSchema = new mongoose.Schema({
    questionId: {
        type: Number,
        required: true,
    },
    question: {
        type: String,
        required: true,
    },
    voiceRecording: {
        type: String, // Base64 encoded audio data or S3 URL
        default: null,
    },
    textResponse: {
        type: String,
        default: null,
    },
    duration: {
        type: Number, // Duration in seconds
        default: 0,
    },
    timestamp: {
        type: Date,
        default: Date.now,
    },
});

const interviewSchema = new mongoose.Schema({
    studentId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student',
        required: true,
    },
    interviewType: {
        type: String,
        enum: ['aptitude', 'technical', 'hr', 'behavioral'],
        default: 'aptitude',
    },
    title: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: ['in-progress', 'submitted', 'evaluated'],
        default: 'in-progress',
    },
    responses: [interviewResponseSchema],
    totalDuration: {
        type: Number, // Total duration in seconds
        default: 0,
    },
    score: {
        type: Number,
        default: null,
    },
    feedback: {
        type: String,
        default: null,
    },
    evaluatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student', // Admin ID
        default: null,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
    submittedAt: {
        type: Date,
        default: null,
    },
    evaluatedAt: {
        type: Date,
        default: null,
    },
});

module.exports = mongoose.model('Interview', interviewSchema);
