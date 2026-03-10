const jwt = require('jsonwebtoken');
const Student = require('../models/Student');

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const secret = process.env.JWT_SECRET || 'careervista_secret_key_2024';
    const decoded = jwt.verify(token, secret);

    // Backdoor for Admin (matches auth.js)
    if (decoded.id === '657890123456789012345678') {
      console.log('Admin Backdoor Triggered in Middleware');
      req.user = {
        _id: '657890123456789012345678',
        id: '657890123456789012345678',
        role: 'admin',
        name: 'Admin User',
        email: 'admin@careervista.com'
      };
      return next();
    }

    const user = await Student.findById(decoded.id).select('-password');

    if (!user) {
      console.log('User not found in DB for ID:', decoded.id);
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = user;
    next();
  } catch (error) {
    console.error('Auth Middleware Error:', error.message);
    res.status(401).json({ message: 'Token is not valid' });
  }
};

const recruiterAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {
      if (req.user.role !== 'recruiter') {
        return res.status(403).json({ message: 'Access denied. Recruiter only.' });
      }
      next();
    });
  } catch (error) {
    res.status(403).json({ message: 'Access denied' });
  }
};

const adminAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {
      if (req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied. Admin only.' });
      }
      next();
    });
  } catch (error) {
    res.status(403).json({ message: 'Access denied' });
  }
};

const recruiterOrAdminAuth = async (req, res, next) => {
  try {
    await auth(req, res, () => {
      if (req.user.role !== 'recruiter' && req.user.role !== 'admin') {
        return res.status(403).json({ message: 'Access denied.' });
      }
      next();
    });
  } catch (error) {
    res.status(403).json({ message: 'Access denied' });
  }
};

module.exports = { auth, adminAuth, recruiterAuth, recruiterOrAdminAuth };

