const express = require('express');
const { School } = require('../models');
const { catchAsync, AppError } = require('../middleware/error');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// Get all active schools (for school selection page)
router.get('/', optionalAuth, catchAsync(async (req, res, next) => {
  const schools = await School.find(
    { isActive: true },
    'schoolId schoolName schoolCode logo establishedYear address.city address.state'
  ).sort({ schoolName: 1 });

  res.status(200).json({
    status: 'success',
    results: schools.length,
    data: {
      schools
    }
  });
}));

// Get school by code or ID
router.get('/:identifier', catchAsync(async (req, res, next) => {
  const { identifier } = req.params;
  
  let school;
  
  // Check if identifier is ObjectId or school code
  if (identifier.match(/^[0-9a-fA-F]{24}$/)) {
    // It's an ObjectId
    school = await School.findById(identifier);
  } else {
    // It's a school code
    school = await School.findOne({ 
      schoolCode: identifier.toUpperCase(),
      isActive: true 
    });
  }

  if (!school) {
    return next(new AppError('School not found', 404));
  }

  if (!school.isActive) {
    return next(new AppError('School is not active', 403));
  }

  // Return public school information
  res.status(200).json({
    status: 'success',
    data: {
      school: {
        id: school._id,
        schoolId: school.schoolId,
        schoolName: school.schoolName,
        schoolCode: school.schoolCode,
        logo: school.logo,
        address: school.address,
        contactInfo: {
          email: school.contactInfo.email,
          phone: school.contactInfo.phone,
          website: school.contactInfo.website
        },
        establishedYear: school.establishedYear,
        settings: {
          academicYear: school.settings.academicYear,
          currency: school.settings.currency
        }
      }
    }
  });
}));

// Search schools by name or code
router.get('/search/:query', optionalAuth, catchAsync(async (req, res, next) => {
  const { query } = req.params;
  
  if (!query || query.trim().length < 2) {
    return next(new AppError('Search query must be at least 2 characters long', 400));
  }

  const searchRegex = new RegExp(query.trim(), 'i');
  
  const schools = await School.find({
    isActive: true,
    $or: [
      { schoolName: searchRegex },
      { schoolCode: searchRegex },
      { 'address.city': searchRegex }
    ]
  }, 'schoolId schoolName schoolCode logo address.city address.state establishedYear')
  .sort({ schoolName: 1 })
  .limit(20);

  res.status(200).json({
    status: 'success',
    results: schools.length,
    data: {
      schools
    }
  });
}));

module.exports = router;