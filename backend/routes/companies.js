const express = require('express');
const Company = require('../models/Company');
const { auth, adminAuth } = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/companies/public
// @desc    Get all companies (minimal info for registration)
// @access  Public
router.get('/public', async (req, res) => {
  try {
    const companies = await Company.find({}, 'name _id').sort({ name: 1 });
    res.json(companies);
  } catch (error) {
    console.error('Get public companies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/companies
// @desc    Get all companies
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const companies = await Company.find().sort({ createdAt: -1 });
    res.json(companies);
  } catch (error) {
    console.error('Get companies error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/companies/:id
// @desc    Get company by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json(company);
  } catch (error) {
    console.error('Get company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/companies
// @desc    Create a new company
// @access  Private/Admin
router.post('/', adminAuth, async (req, res) => {
  try {
    const {
      name,
      email,
      description,
      website,
      location,
      industry,
      contactPerson,
      requirements,
    } = req.body;

    // Check if company already exists
    let company = await Company.findOne({ email });
    if (company) {
      return res.status(400).json({ message: 'Company already exists' });
    }

    company = new Company({
      name,
      email,
      description,
      website,
      location,
      industry,
      contactPerson,
      requirements: requirements || {},
    });

    await company.save();
    res.status(201).json(company);
  } catch (error) {
    console.error('Create company error:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// @route   PUT /api/companies/:id
// @desc    Update company
// @access  Private/Admin
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const company = await Company.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true, runValidators: true }
    );

    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    res.json(company);
  } catch (error) {
    console.error('Update company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/companies/:id
// @desc    Delete company
// @access  Private/Admin
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    console.error('Delete company error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

