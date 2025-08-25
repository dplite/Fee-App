const express = require('express');
const { body, validationResult } = require('express-validator');
const { Student, School } = require('../models');
const { catchAsync, AppError } = require('../middleware/error');
const { createSendToken, extractToken, verifyToken } = require('../utils/jwt');
const { protect, validateSchool } = require('../middleware/auth');
const { assignFeesToNewStudent } = require('../services/feeAssignmentService');

const router = express.Router();

// Validation middleware
const validateRegistration = [
  body('schoolCode').notEmpty().withMessage('School code is required'),
  body('studentId').notEmpty().withMessage('Student ID is required'),
  body('rollNumber').notEmpty().withMessage('Roll number is required'),
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('class').notEmpty().withMessage('Class is required'),
  body('section').notEmpty().withMessage('Section is required'),
  body('parentPhone').isMobilePhone().withMessage('Please provide a valid phone number')
];

const validateLogin = [
  body('schoolCode').notEmpty().withMessage('School code is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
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

// Student Registration
router.post('/register', 
  validateRegistration,
  handleValidationErrors,
  validateSchool,
  catchAsync(async (req, res, next) => {
    const {
      studentId,
      rollNumber,
      firstName,
      lastName,
      email,
      password,
      class: studentClass,
      section,
      academicYear,
      parentPhone,
      parentEmail,
      fatherName,
      motherName,
      address
    } = req.body;

    // Check if student already exists in this school
    const existingStudent = await Student.findOne({
      schoolId: req.school._id,
      $or: [
        { email: email.toLowerCase() },
        { studentId },
        { rollNumber }
      ]
    });

    if (existingStudent) {
      let message = 'Student already exists';
      if (existingStudent.email === email.toLowerCase()) {
        message = 'Email already registered';
      } else if (existingStudent.studentId === studentId) {
        message = 'Student ID already exists';
      } else if (existingStudent.rollNumber === rollNumber) {
        message = 'Roll number already exists';
      }
      return next(new AppError(message, 400));
    }

    // Create new student
    const newStudent = await Student.create({
      schoolId: req.school._id,
      studentId,
      rollNumber,
      name: {
        firstName,
        lastName
      },
      email: email.toLowerCase(),
      password,
      class: studentClass,
      section,
      academicYear: academicYear || req.school.settings.academicYear,
      parentContact: {
        fatherName,
        motherName,
        phone: parentPhone,
        email: parentEmail
      },
      address
    });

    // Automatically assign applicable fees to the new student
    try {
      await assignFeesToNewStudent(newStudent._id, req.school._id);
    } catch (error) {
      console.error('Failed to assign fees to new student:', error);
      // Don't fail registration if fee assignment fails
    }

    // Send token response
    createSendToken(newStudent, 201, res, req.school._id);
  })
);

// Student Login
router.post('/login',
  validateLogin,
  handleValidationErrors,
  validateSchool,
  catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    // Find student in the specified school
    const student = await Student.findOne({
      schoolId: req.school._id,
      email: email.toLowerCase(),
      isActive: true
    }).select('+password');

    if (!student || !(await student.correctPassword(password, student.password))) {
      return next(new AppError('Incorrect email or password', 401));
    }

    // Update last login
    student.lastLogin = new Date();
    await student.save({ validateBeforeSave: false });

    createSendToken(student, 200, res, req.school._id);
  })
);

// Logout
router.post('/logout', (req, res) => {
  res.cookie('jwt', 'loggedout', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true
  });
  
  res.status(200).json({
    status: 'success',
    message: 'Logged out successfully'
  });
});

// Check if user is logged in (for protected routes)
router.get('/me', protect, catchAsync(async (req, res, next) => {
  res.status(200).json({
    status: 'success',
    data: {
      user: {
        id: req.user._id,
        studentId: req.user.studentId,
        name: req.user.name,
        email: req.user.email,
        class: req.user.class,
        section: req.user.section,
        rollNumber: req.user.rollNumber,
        academicYear: req.user.academicYear,
        schoolId: req.user.schoolId,
        lastLogin: req.user.lastLogin
      }
    }
  });
}));

// Refresh token
router.post('/refresh', catchAsync(async (req, res, next) => {
  const token = extractToken(req);
  
  if (!token) {
    return next(new AppError('No token provided', 401));
  }

  try {
    const decoded = await verifyToken(token);
    const student = await Student.findById(decoded.id).populate('schoolId');
    
    if (!student) {
      return next(new AppError('Student not found', 401));
    }

    if (student.changedPasswordAfter(decoded.iat)) {
      return next(new AppError('Password recently changed. Please log in again', 401));
    }

    createSendToken(student, 200, res, student.schoolId._id);
  } catch (error) {
    return next(new AppError('Invalid or expired token', 401));
  }
}));

// Verify token (for frontend to check if token is valid)
router.get('/verify', catchAsync(async (req, res, next) => {
  const token = extractToken(req);
  
  if (!token) {
    return res.status(401).json({
      status: 'fail',
      message: 'No token provided'
    });
  }

  try {
    const decoded = await verifyToken(token);
    const student = await Student.findById(decoded.id).populate('schoolId');
    
    if (!student || student.changedPasswordAfter(decoded.iat)) {
      return res.status(401).json({
        status: 'fail',
        message: 'Invalid token'
      });
    }

    res.status(200).json({
      status: 'success',
      data: {
        valid: true,
        user: {
          id: student._id,
          studentId: student.studentId,
          name: student.name,
          email: student.email,
          schoolId: student.schoolId
        }
      }
    });
  } catch (error) {
    res.status(401).json({
      status: 'fail',
      message: 'Invalid token'
    });
  }
}));

// Update password
router.patch('/update-password', 
  protect,
  [
    body('currentPassword').notEmpty().withMessage('Current password is required'),
    body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters long')
  ],
  handleValidationErrors,
  catchAsync(async (req, res, next) => {
    const { currentPassword, newPassword } = req.body;
    
    // Get user with password
    const student = await Student.findById(req.user._id).select('+password');
    
    if (!(await student.correctPassword(currentPassword, student.password))) {
      return next(new AppError('Your current password is incorrect', 401));
    }
    
    student.password = newPassword;
    await student.save();
    
    createSendToken(student, 200, res, req.schoolId);
  })
);

module.exports = router;