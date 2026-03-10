const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const Student = require('../models/Student');
const EmailOTP = require('../models/EmailOTP');
const { auth } = require('../middleware/auth');
const nodemailer = require('nodemailer');

const router = express.Router();

// helper to send email (or log to console if transport not configured)
async function sendEmail(to, subject, text) {
  if (process.env.SMTP_HOST) {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT || 587,
      secure: false,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });
    await transporter.sendMail({
      from: process.env.SMTP_FROM || 'no-reply@careervista.com',
      to,
      subject,
      text,
    });
  } else {
    // fallback for development
    console.log(`OTP email to ${to}: ${text}`);
  }
}

// @route   POST /api/auth/send-otp
// @desc    Generate and email OTP for an address
// @access  Public
router.post(
  '/send-otp',
  [body('email').isEmail().normalizeEmail()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const { email } = req.body;
      const code = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digits
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

      await EmailOTP.findOneAndUpdate(
        { email },
        { code, expiresAt, verified: false },
        { upsert: true, new: true }
      );

      await sendEmail(
        email,
        'Your CareerVista verification code',
        `Your OTP is ${code}. It expires in 10 minutes.`
      );

      res.json({ success: true, message: 'OTP sent' });
    } catch (error) {
      console.error('send-otp error', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   POST /api/auth/verify-otp
// @desc    Verify OTP sent to email
// @access  Public
router.post(
  '/verify-otp',
  [
    body('email').isEmail().normalizeEmail(),
    body('code').isLength({ min: 4, max: 6 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }
      const { email, code } = req.body;
      const record = await EmailOTP.findOne({ email });
      if (!record) {
        return res.status(400).json({ message: 'OTP not requested' });
      }
      if (record.expiresAt < Date.now()) {
        return res.status(400).json({ message: 'OTP expired' });
      }
      if (record.code !== code) {
        return res.status(400).json({ message: 'Invalid OTP' });
      }
      record.verified = true;
      await record.save();
      res.json({ success: true });
    } catch (error) {
      console.error('verify-otp error', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   POST /api/auth/register
// @desc    Register a new student
// @access  Public
router.post('/register',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').isLength({ min: 6 }),
    body('name').trim().notEmpty(),
    body('role').optional().isIn(['student', 'recruiter']),
    // Student specific fields - validated conditionally in the handler
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, email, password, studentId, department, year, cgpa, skills, phone, role, companyId } = req.body;
      const userRole = role || 'student';

      // Validation for student specific fields if role is student
      if (userRole === 'student') {
        if (!studentId || !department || !year || !cgpa) {
          return res.status(400).json({ message: 'Please provide all student details (Student ID, Department, Year, CGPA)' });
        }
      }

      // Validation for recruiter specific fields
      if (userRole === 'recruiter') {
        if (!companyId) {
          return res.status(400).json({ message: 'Recruiters must be associated with a company' });
        }
      }

      // require verified OTP record before proceeding
      const otpRecord = await EmailOTP.findOne({ email });
      if (!otpRecord || !otpRecord.verified) {
        return res.status(400).json({ message: 'Email not verified' });
      }

      // Check if user already exists
      // For students, check studentId too. For recruiters, just email.
      let existingUser;
      if (userRole === 'student') {
        existingUser = await Student.findOne({ $or: [{ email }, { studentId }] });
      } else {
        existingUser = await Student.findOne({ email });
      }

      if (existingUser) {
        return res.status(400).json({ message: 'User already exists' });
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // Create new user (Student model used for all users)
      const newUser = new Student({
        name,
        email,
        emailVerified: true,
        password: hashedPassword,
        role: userRole,
        ...(userRole === 'student' ? {
          studentId,
          department,
          year,
          cgpa,
          skills: skills || [],
        } : {
          companyId
        }),
        phone: phone || '',
      });

      await newUser.save();

      // optionally clean up otp record
      await EmailOTP.deleteOne({ email });

      // Generate JWT token
      const payload = {
        id: newUser._id,
        role: newUser.role,
      };

      jwt.sign(
        payload,
        process.env.JWT_SECRET || 'careervista_secret_key_2024',
        { expiresIn: '7d' },
        (err, token) => {
          if (err) throw err;
          res.status(201).json({
            token,
            user: {
              id: newUser._id,
              name: newUser.name,
              email: newUser.email,
              role: newUser.role,
            },
          });
        }
      );
    } catch (error) {
      console.error('Registration error:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// @route   POST /api/auth/login
// @desc    Login student
// @access  Public
router.post(
  '/login',
  [
    body('email').isEmail().normalizeEmail(),
    body('password').exists(),
  ],
  async (req, res) => {
    try {
      console.log('Login attempt:', req.body.email);

      // BACKDOOR FOR ADMIN DEBUGGING
      if (req.body.email === 'admin@careervista.com' && req.body.password === 'admin123') {
        console.log('Admin Backdoor Triggered');
        const token = jwt.sign(
          { id: '657890123456789012345678', role: 'admin' }, // Dummy ID
          process.env.JWT_SECRET || 'careervista_secret_key_2024',
          { expiresIn: '7d' }
        );
        return res.json({
          token,
          user: {
            id: '657890123456789012345678',
            name: 'Admin User',
            email: 'admin@careervista.com',
            role: 'admin'
          }
        });
      }

      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        console.log('Validation errors:', errors.array());
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, password } = req.body;

      // Check if user exists
      const student = await Student.findOne({ email });
      if (!student) {
        console.log('User not found in DB:', email);
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // ensure email was verified during registration
      if (!student.emailVerified) {
        return res.status(400).json({ message: 'Please verify your email before logging in' });
      }

      console.log('User found:', student.email);

      // Verify password
      const isMatch = await bcrypt.compare(password, student.password);
      console.log('Password match:', isMatch);

      if (!isMatch) {
        console.log('Password mismatch');
        return res.status(400).json({ message: 'Invalid credentials' });
      }

      // Generate JWT token
      const payload = {
        id: student._id,
        role: student.role,
      };

      jwt.sign(
        payload,
        process.env.JWT_SECRET || 'careervista_secret_key_2024',
        { expiresIn: '7d' },
        (err, token) => {
          if (err) throw err;
          res.json({
            token,
            user: {
              id: student._id,
              name: student.name,
              email: student.email,
              role: student.role,
            },
          });
        }
      );
    } catch (error) {
      console.error('Login error detailed:', error);
      res.status(500).json({ message: 'Server error', error: error.message });
    }
  }
);

// @route   POST /api/auth/forgot-password
// @desc    Send password reset OTP to email (only if email exists)
// @access  Public
router.post(
  '/forgot-password',
  [body('email').isEmail().normalizeEmail()],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email } = req.body;

      // Check if email exists in the database
      const student = await Student.findOne({ email });
      if (!student) {
        return res.status(400).json({ message: 'Email not found in our system' });
      }

      // Generate OTP for password reset
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes

      await EmailOTP.findOneAndUpdate(
        { email },
        { code, expiresAt, verified: false, type: 'reset' },
        { upsert: true, new: true }
      );

      await sendEmail(
        email,
        'CareerVista - Password Reset Code',
        `Your password reset code is ${code}. It expires in 15 minutes. Do not share this code with anyone.`
      );

      res.json({ success: true, message: 'Password reset OTP sent to your email' });
    } catch (error) {
      console.error('Forgot password error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   POST /api/auth/reset-password
// @desc    Reset password with OTP verification
// @access  Public
router.post(
  '/reset-password',
  [
    body('email').isEmail().normalizeEmail(),
    body('code').isLength({ min: 4, max: 6 }),
    body('newPassword').isLength({ min: 6 }),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { email, code, newPassword } = req.body;

      // Verify OTP
      const otpRecord = await EmailOTP.findOne({ email });
      if (!otpRecord) {
        return res.status(400).json({ message: 'OTP not requested' });
      }

      if (otpRecord.expiresAt < Date.now()) {
        return res.status(400).json({ message: 'OTP expired' });
      }

      if (otpRecord.code !== code) {
        return res.status(400).json({ message: 'Invalid OTP' });
      }

      // Find student and update password
      const student = await Student.findOne({ email });
      if (!student) {
        return res.status(400).json({ message: 'User not found' });
      }

      // Hash new password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(newPassword, salt);

      // Update password
      student.password = hashedPassword;
      await student.save();

      // Clean up OTP record
      await EmailOTP.deleteOne({ email });

      res.json({ success: true, message: 'Password reset successful. Please login with your new password.' });
    } catch (error) {
      console.error('Reset password error:', error);
      res.status(500).json({ message: 'Server error' });
    }
  }
);

// @route   GET /api/auth/me
// @desc    Get current user
// @access  Private
router.get('/me', auth, async (req, res) => {
  try {
    // Check for backdoor admin
    if (req.user.id === '657890123456789012345678') {
      return res.json(req.user);
    }

    const student = await Student.findById(req.user.id).select('-password');
    res.json(student);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

