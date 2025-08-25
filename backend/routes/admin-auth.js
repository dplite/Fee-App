const express = require('express');
const { body, validationResult } = require('express-validator');
const { Admin, School } = require('../models');
const { catchAsync, AppError } = require('../middleware/error');
const { createSendToken, extractToken, verifyToken } = require('../utils/jwt');
const { validateSchool } = require('../middleware/auth');

const router = express.Router();

// Admin protection middleware
const protectAdmin = async (req, res, next) => {
  try {
    // Extract token
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.admin_jwt) {
      token = req.cookies.admin_jwt;
    }

    if (!token) {
      return next(new AppError('You are not logged in! Please log in to get access.', 401));
    }

    // Verify token
    const decoded = await verifyToken(token);

    // Check if admin still exists
    const currentAdmin = await Admin.findById(decoded.id).populate('schoolId');
    
    if (!currentAdmin) {
      return next(new AppError('The admin belonging to this token does no longer exist.', 401));
    }

    // Check if admin changed password after the token was issued
    if (currentAdmin.changedPasswordAfter(decoded.iat)) {
      return next(new AppError('Admin recently changed password! Please log in again.', 401));
    }

    // Check if school is still active
    if (!currentAdmin.schoolId.isActive) {
      return next(new AppError('School account is not active. Please contact support.', 403));
    }

    // Grant access to protected route
    req.admin = currentAdmin;
    req.schoolId = currentAdmin.schoolId._id;
    next();
  } catch (error) {
    return next(new AppError('Invalid token. Please log in again!', 401));
  }
};

// Admin-specific token signing
const signAdminToken = (id, schoolId, type = 'admin') => {
  const jwt = require('jsonwebtoken');
  return jwt.sign(
    { 
      id, 
      schoolId, 
      type,
      iat: Math.floor(Date.now() / 1000)
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRE
    }
  );
};

// Helper function to create admin token
const createSendAdminToken = (admin, statusCode, res, schoolId) => {
  const token = signAdminToken(admin._id, schoolId, 'admin');
  
  const cookieOptions = {
    expires: new Date(
      Date.now() + 7 * 24 * 60 * 60 * 1000 // 7 days
    ),
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax'
  };

  res.cookie('admin_jwt', token, cookieOptions);

  // Remove password from output
  admin.password = undefined;

  res.status(statusCode).json({
    status: 'success',
    token,
    data: {
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        adminId: admin.adminId,
        role: admin.role,
        permissions: admin.permissions,
        schoolId: admin.schoolId
      }
    }
  });
};

// Validation middleware
const validateAdminLogin = [
  body('schoolCode').notEmpty().withMessage('School code is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

const validateAdminRegistration = [
  body('schoolCode').notEmpty().withMessage('School code is required'),
  body('adminId').notEmpty().withMessage('Admin ID is required'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  body('phone').isMobilePhone().withMessage('Please provide a valid phone number'),
  body('role').optional().isIn(['super_admin', 'admin', 'fee_manager', 'accountant']).withMessage('Invalid role')
];

// Helper function to check validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorMessages = errors.array().map(error => error.msg);
    return res.status(400).json({
      status: 'fail',
      message: 'Validation failed',
      errors: errorMessages
    });
  }
  next();
};

// Admin Login
router.post('/login',
  validateAdminLogin,
  handleValidationErrors,
  validateSchool,
  catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    // Find admin in the specified school
    const admin = await Admin.findOne({
      schoolId: req.school._id,
      email: email.toLowerCase(),
      isActive: true
    }).select('+password').populate('schoolId');

    if (!admin || !(await admin.correctPassword(password, admin.password))) {
      return next(new AppError('Incorrect email or password', 401));
    }

    // Update last login
    admin.lastLogin = new Date();
    await admin.save({ validateBeforeSave: false });

    // Create token with admin type
    createSendAdminToken(admin, 200, res, req.school._id);
  })
);

// Admin Registration (for creating new admins)
router.post('/register',
  validateAdminRegistration,
  handleValidationErrors,
  validateSchool,
  catchAsync(async (req, res, next) => {
    const {
      adminId,
      firstName,
      lastName,
      email,
      password,
      phone,
      role = 'admin'
    } = req.body;

    // Check if admin already exists in this school
    const existingAdmin = await Admin.findOne({
      schoolId: req.school._id,
      $or: [
        { email: email.toLowerCase() },
        { adminId }
      ]
    });

    if (existingAdmin) {
      let message = 'Admin already exists';
      if (existingAdmin.email === email.toLowerCase()) {
        message = 'Email already registered';
      } else if (existingAdmin.adminId === adminId) {
        message = 'Admin ID already exists';
      }
      return next(new AppError(message, 400));
    }

    // Create new admin
    const newAdmin = await Admin.create({
      schoolId: req.school._id,
      adminId,
      name: {
        firstName,
        lastName
      },
      email: email.toLowerCase(),
      password,
      phone,
      role
    });

    // Send token response
    createSendAdminToken(newAdmin, 201, res, req.school._id);
  })
);

// Get current admin profile
router.get('/me', protectAdmin, catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: 'success',
    data: {
      admin: {
        id: req.admin._id,
        adminId: req.admin.adminId,
        name: req.admin.name,
        email: req.admin.email,
        phone: req.admin.phone,
        role: req.admin.role,
        permissions: req.admin.permissions,
        schoolId: req.admin.schoolId,
        lastLogin: req.admin.lastLogin
      }
    }
  });
}));

// Logout
router.post('/logout', (req, res) => {
  res.cookie('admin_jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
});

module.exports = router;