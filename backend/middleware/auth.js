const { promisify } = require('util');
const jwt = require('jsonwebtoken');
const { Student, School } = require('../models');
const { extractToken, verifyToken } = require('../utils/jwt');

// Middleware to protect routes - requires valid JWT
const protect = async (req, res, next) => {
  try {
    // 1) Extract token
    const token = extractToken(req);

    if (!token) {
      return res.status(401).json({
        status: 'fail',
        message: 'You are not logged in! Please log in to get access.'
      });
    }

    // 2) Verify token
    const decoded = await verifyToken(token);

    // 3) Check if student still exists
    const currentUser = await Student.findById(decoded.id).populate('schoolId');
    
    if (!currentUser) {
      return res.status(401).json({
        status: 'fail',
        message: 'The user belonging to this token does no longer exist.'
      });
    }

    // 4) Check if user changed password after the token was issued
    if (currentUser.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        status: 'fail',
        message: 'User recently changed password! Please log in again.'
      });
    }

    // 5) Check if school is still active
    if (!currentUser.schoolId.isActive) {
      return res.status(403).json({
        status: 'fail',
        message: 'School account is not active. Please contact administration.'
      });
    }

    // Grant access to protected route
    req.user = currentUser;
    req.schoolId = currentUser.schoolId._id;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        status: 'fail',
        message: 'Invalid token. Please log in again!'
      });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        status: 'fail',
        message: 'Your token has expired! Please log in again.'
      });
    }
    
    return res.status(500).json({
      status: 'error',
      message: 'Authentication error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Middleware to check if user belongs to specific school
const restrictToSchool = (req, res, next) => {
  // This middleware should be used after protect middleware
  if (!req.user || !req.schoolId) {
    return res.status(401).json({
      status: 'fail',
      message: 'Authentication required'
    });
  }

  // Check if the requested school matches user's school
  const requestedSchoolId = req.params.schoolId || req.body.schoolId || req.query.schoolId;
  
  if (requestedSchoolId && requestedSchoolId !== req.schoolId.toString()) {
    return res.status(403).json({
      status: 'fail',
      message: 'You do not have permission to access this school data'
    });
  }

  next();
};

// Middleware to validate school exists and is active (for public routes like login)
const validateSchool = async (req, res, next) => {
  try {
    const { schoolId, schoolCode } = req.body;
    
    let school;
    if (schoolId) {
      school = await School.findById(schoolId);
    } else if (schoolCode) {
      school = await School.findOne({ schoolCode: schoolCode.toUpperCase() });
    }

    if (!school) {
      return res.status(404).json({
        status: 'fail',
        message: 'School not found'
      });
    }

    if (!school.isActive) {
      return res.status(403).json({
        status: 'fail',
        message: 'School account is not active. Please contact administration.'
      });
    }

    req.school = school;
    req.schoolId = school._id;
    next();
  } catch (error) {
    return res.status(500).json({
      status: 'error',
      message: 'School validation error',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Optional authentication - doesn't fail if no token
const optionalAuth = async (req, res, next) => {
  try {
    const token = extractToken(req);
    
    if (token) {
      const decoded = await verifyToken(token);
      const currentUser = await Student.findById(decoded.id).populate('schoolId');
      
      if (currentUser && !currentUser.changedPasswordAfter(decoded.iat)) {
        req.user = currentUser;
        req.schoolId = currentUser.schoolId._id;
      }
    }
    
    next();
  } catch (error) {
    // Silently continue without authentication
    next();
  }
};

module.exports = {
  protect,
  restrictToSchool,
  validateSchool,
  optionalAuth
};