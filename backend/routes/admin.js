const express = require('express');
const { body, validationResult } = require('express-validator');
const { FeeStructure, Student, StudentFees, Payment, School } = require('../models');
const { catchAsync, AppError } = require('../middleware/error');
const { autoAssignFeeToStudents, assignFeesToNewStudent } = require('../services/feeAssignmentService');
const { encrypt } = require('../utils/razorpay');

const router = express.Router();

// Import admin protection middleware
// For now, we'll create a simple middleware that expects school ID in headers
// This will be replaced with proper admin authentication middleware
const requireSchoolId = async (req, res, next) => {
  const schoolId = req.headers['x-school-id'];
  if (!schoolId) {
    return res.status(401).json({
      status: 'fail',
      message: 'School ID required in x-school-id header for admin operations'
    });
  }
  req.schoolId = schoolId;
  next();
};

// Validation middleware for fee structure
const validateFeeStructure = [
  body('feeType').isIn(['tuition', 'library', 'laboratory', 'sports', 'transport', 'exam', 'development', 'computer', 'activity', 'other']).withMessage('Invalid fee type'),
  body('feeTitle').notEmpty().withMessage('Fee title is required'),
  body('amount').isNumeric().withMessage('Amount must be a number').isFloat({ min: 0 }).withMessage('Amount must be positive'),
  body('class').isArray().withMessage('Class must be an array').notEmpty().withMessage('At least one class is required'),
  body('academicYear').notEmpty().withMessage('Academic year is required'),
  body('frequency').optional().isIn(['one-time', 'monthly', 'quarterly', 'half-yearly', 'yearly']).withMessage('Invalid frequency'),
  body('dueDate').isISO8601().withMessage('Valid due date is required')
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

// Get all fee structures for the school
router.get('/fee-structures', requireSchoolId, catchAsync(async (req, res, next) => {
  const { academicYear, class: studentClass, feeType, isActive } = req.query;
  
  const filter = { schoolId: req.schoolId };
  
  if (academicYear) filter.academicYear = academicYear;
  if (studentClass) filter.class = { $in: [studentClass] };
  if (feeType) filter.feeType = feeType;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  
  const feeStructures = await FeeStructure.find(filter)
    .sort({ class: 1, feeType: 1, dueDate: 1 });
  
  res.status(200).json({
    status: 'success',
    results: feeStructures.length,
    data: {
      feeStructures
    }
  });
}));

// Create new fee structure
router.post('/fee-structures', 
  requireSchoolId,
  validateFeeStructure,
  handleValidationErrors,
  catchAsync(async (req, res, next) => {
    const feeStructureData = {
      ...req.body,
      schoolId: req.schoolId,
      createdBy: req.admin?.id // Will be available when admin auth is implemented
    };
    
    const feeStructure = await FeeStructure.create(feeStructureData);
    
    // Automatically assign this fee to eligible students
    const assignmentResult = await autoAssignFeeToStudents(feeStructure._id, req.schoolId);
    
    res.status(201).json({
      status: 'success',
      data: {
        feeStructure,
        assignment: {
          message: assignmentResult.message,
          assignedToStudents: assignmentResult.assignedCount,
          skippedStudents: assignmentResult.skippedCount,
          totalEligible: assignmentResult.totalEligible || 0
        }
      }
    });
  })
);

// Update fee structure
router.patch('/fee-structures/:id', 
  requireSchoolId,
  validateFeeStructure,
  handleValidationErrors,
  catchAsync(async (req, res, next) => {
    const feeStructure = await FeeStructure.findOneAndUpdate(
      { _id: req.params.id, schoolId: req.schoolId },
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!feeStructure) {
      return next(new AppError('Fee structure not found', 404));
    }
    
    // Automatically assign this updated fee to eligible students
    // This will create StudentFees for new students and skip existing ones
    const assignmentResult = await autoAssignFeeToStudents(feeStructure._id, req.schoolId);
    
    res.status(200).json({
      status: 'success',
      data: {
        feeStructure,
        assignment: {
          message: assignmentResult.message,
          assignedToStudents: assignmentResult.assignedCount,
          skippedStudents: assignmentResult.skippedCount,
          totalEligible: assignmentResult.totalEligible || 0
        }
      }
    });
  })
);

// Delete fee structure
router.delete('/fee-structures/:id', requireSchoolId, catchAsync(async (req, res, next) => {
  const feeStructure = await FeeStructure.findOneAndDelete({
    _id: req.params.id,
    schoolId: req.schoolId
  });
  
  if (!feeStructure) {
    return next(new AppError('Fee structure not found', 404));
  }
  
  res.status(204).json({
    status: 'success',
    data: null
  });
}));

// ============ STUDENT MANAGEMENT ============

// Get all students for the school
router.get('/students', requireSchoolId, catchAsync(async (req, res, next) => {
  const { class: studentClass, section, academicYear, isActive, search } = req.query;
  
  const filter = { schoolId: req.schoolId };
  
  if (studentClass) filter.class = studentClass;
  if (section) filter.section = section;
  if (academicYear) filter.academicYear = academicYear;
  if (isActive !== undefined) filter.isActive = isActive === 'true';
  
  // Search functionality
  if (search) {
    filter.$or = [
      { 'name.firstName': { $regex: search, $options: 'i' } },
      { 'name.lastName': { $regex: search, $options: 'i' } },
      { email: { $regex: search, $options: 'i' } },
      { studentId: { $regex: search, $options: 'i' } },
      { rollNumber: { $regex: search, $options: 'i' } }
    ];
  }
  
  const students = await Student.find(filter)
    .select('-password')
    .sort({ class: 1, section: 1, rollNumber: 1 });
  
  res.status(200).json({
    status: 'success',
    results: students.length,
    data: {
      students
    }
  });
}));

// Get student details with fee information
router.get('/students/:id', requireSchoolId, catchAsync(async (req, res, next) => {
  const student = await Student.findOne({
    _id: req.params.id,
    schoolId: req.schoolId
  }).select('-password');
  
  if (!student) {
    return next(new AppError('Student not found', 404));
  }
  
  // Get student's fee information
  const studentFees = await StudentFees.find({
    studentId: student._id,
    schoolId: req.schoolId
  }).populate('feeStructureId');
  
  const payments = await Payment.find({
    studentId: student._id,
    schoolId: req.schoolId
  }).sort({ createdAt: -1 }).limit(10);
  
  res.status(200).json({
    status: 'success',
    data: {
      student,
      fees: studentFees,
      recentPayments: payments
    }
  });
}));

// Create new student (Admin)
router.post('/students', requireSchoolId, catchAsync(async (req, res, next) => {
  const studentData = {
    ...req.body,
    schoolId: req.schoolId
  };
  
  // Check for duplicates
  const existingStudent = await Student.findOne({
    schoolId: req.schoolId,
    $or: [
      { email: studentData.email?.toLowerCase() },
      { studentId: studentData.studentId },
      { rollNumber: studentData.rollNumber }
    ]
  });
  
  if (existingStudent) {
    let message = 'Student already exists';
    if (existingStudent.email === studentData.email?.toLowerCase()) {
      message = 'Email already registered';
    } else if (existingStudent.studentId === studentData.studentId) {
      message = 'Student ID already exists';
    } else if (existingStudent.rollNumber === studentData.rollNumber) {
      message = 'Roll number already exists';
    }
    return next(new AppError(message, 400));
  }
  
  const student = await Student.create(studentData);
  
  // Automatically assign applicable fees to the new student
  let feeAssignmentResult = null;
  try {
    feeAssignmentResult = await assignFeesToNewStudent(student._id, req.schoolId);
  } catch (error) {
    console.error('Failed to assign fees to new student:', error);
  }
  
  res.status(201).json({
    status: 'success',
    data: {
      student,
      feeAssignment: feeAssignmentResult
    }
  });
}));

// Update student (Admin)
router.patch('/students/:id', requireSchoolId, catchAsync(async (req, res, next) => {
  const student = await Student.findOneAndUpdate(
    { _id: req.params.id, schoolId: req.schoolId },
    req.body,
    { new: true, runValidators: true }
  ).select('-password');
  
  if (!student) {
    return next(new AppError('Student not found', 404));
  }
  
  res.status(200).json({
    status: 'success',
    data: {
      student
    }
  });
}));

// Delete student (Admin)
router.delete('/students/:id', requireSchoolId, catchAsync(async (req, res, next) => {
  const student = await Student.findOneAndDelete({
    _id: req.params.id,
    schoolId: req.schoolId
  });
  
  if (!student) {
    return next(new AppError('Student not found', 404));
  }
  
  // Also delete associated student fees and payments
  await StudentFees.deleteMany({ studentId: req.params.id, schoolId: req.schoolId });
  await Payment.deleteMany({ studentId: req.params.id, schoolId: req.schoolId });
  
  res.status(204).json({
    status: 'success',
    data: null
  });
}));

// ============ FEE ASSIGNMENT ============

// Assign fee structure to students (bulk operation)
router.post('/assign-fees', requireSchoolId, catchAsync(async (req, res, next) => {
  const { feeStructureId, studentIds, customDueDate } = req.body;
  
  if (!feeStructureId || !studentIds || !Array.isArray(studentIds)) {
    return next(new AppError('Fee structure ID and student IDs array are required', 400));
  }
  
  // Verify fee structure exists and belongs to school
  const feeStructure = await FeeStructure.findOne({
    _id: feeStructureId,
    schoolId: req.schoolId,
    isActive: true
  });
  
  if (!feeStructure) {
    return next(new AppError('Fee structure not found', 404));
  }
  
  // Verify students exist and belong to school
  const students = await Student.find({
    _id: { $in: studentIds },
    schoolId: req.schoolId,
    isActive: true
  });
  
  if (students.length !== studentIds.length) {
    return next(new AppError('Some students not found or inactive', 400));
  }
  
  // Create student fees records
  const studentFeesData = students.map(student => ({
    schoolId: req.schoolId,
    studentId: student._id,
    feeStructureId: feeStructure._id,
    academicYear: feeStructure.academicYear,
    dueDate: customDueDate ? new Date(customDueDate) : feeStructure.dueDate,
    amount: feeStructure.amount,
    status: 'pending'
  }));
  
  // Use insertMany with ordered: false to continue on duplicates
  const result = await StudentFees.insertMany(studentFeesData, { ordered: false });
  
  res.status(201).json({
    status: 'success',
    message: `Fee assigned to ${result.length} students`,
    data: {
      assignedFees: result.length,
      feeStructure: feeStructure.feeTitle
    }
  });
}));

// ============ REPORTS AND ANALYTICS ============

// Get fee collection summary
router.get('/reports/fee-summary', requireSchoolId, catchAsync(async (req, res, next) => {
  const { academicYear, month } = req.query;
  
  const matchStage = { schoolId: req.schoolId };
  if (academicYear) matchStage.academicYear = academicYear;
  
  // Date filter for payments
  let dateFilter = {};
  if (month) {
    const startDate = new Date(`${month}-01`);
    const endDate = new Date(startDate.getFullYear(), startDate.getMonth() + 1, 0);
    dateFilter = {
      createdAt: {
        $gte: startDate,
        $lte: endDate
      }
    };
  }
  
  // Get total fees assigned
  const totalFeesAssigned = await StudentFees.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: '$amount' },
        totalFees: { $sum: 1 },
        paidFees: {
          $sum: {
            $cond: [{ $eq: ['$status', 'paid'] }, 1, 0]
          }
        },
        paidAmount: {
          $sum: {
            $cond: [{ $eq: ['$status', 'paid'] }, '$amount', 0]
          }
        }
      }
    }
  ]);
  
  // Get payment summary
  const paymentSummary = await Payment.aggregate([
    { $match: { schoolId: req.schoolId, status: 'completed', ...dateFilter } },
    {
      $group: {
        _id: null,
        totalCollected: { $sum: '$amount' },
        totalTransactions: { $sum: 1 }
      }
    }
  ]);
  
  const summary = totalFeesAssigned[0] || {};
  const payments = paymentSummary[0] || {};
  
  res.status(200).json({
    status: 'success',
    data: {
      summary: {
        totalFeesAssigned: summary.totalAmount || 0,
        totalFeesCount: summary.totalFees || 0,
        paidFeesCount: summary.paidFees || 0,
        paidAmount: summary.paidAmount || 0,
        pendingAmount: (summary.totalAmount || 0) - (summary.paidAmount || 0),
        collectionRate: summary.totalAmount ? 
          ((summary.paidAmount || 0) / summary.totalAmount * 100).toFixed(2) : 0
      },
      payments: {
        totalCollected: payments.totalCollected || 0,
        totalTransactions: payments.totalTransactions || 0
      }
    }
  });  
}));

// ============ RAZORPAY CONFIGURATION ============

// Get current Razorpay configuration
router.get('/razorpay-config', requireSchoolId, catchAsync(async (req, res, next) => {
  const school = await School.findById(req.schoolId).select('razorpayConfig.isActive');
  
  if (!school) {
    return next(new AppError('School not found', 404));
  }
  
  res.status(200).json({
    status: 'success',
    data: {
      isConfigured: school.razorpayConfig?.isActive || false
    }
  });
}));

// Configure Razorpay settings
router.post('/razorpay-config', 
  requireSchoolId,
  [
    body('keyId').notEmpty().withMessage('Razorpay Key ID is required'),
    body('keySecret').notEmpty().withMessage('Razorpay Key Secret is required'),
    body('webhookSecret').optional().isString().withMessage('Webhook secret must be a string')
  ],
  handleValidationErrors,
  catchAsync(async (req, res, next) => {
    const { keyId, keySecret, webhookSecret } = req.body;
    const encryptionKey = process.env.ENCRYPTION_KEY;
    
    if (!encryptionKey) {
      return next(new AppError('Encryption key not configured', 500));
    }
    
    // Encrypt the credentials before storing
    const encryptedKeyId = encrypt(keyId, encryptionKey);
    const encryptedKeySecret = encrypt(keySecret, encryptionKey);
    const encryptedWebhookSecret = webhookSecret ? encrypt(webhookSecret, encryptionKey) : '';
    
    const school = await School.findByIdAndUpdate(
      req.schoolId,
      {
        razorpayConfig: {
          keyId: encryptedKeyId,
          keySecret: encryptedKeySecret,
          webhookSecret: encryptedWebhookSecret,
          isActive: true
        }
      },
      { new: true, runValidators: true }
    );
    
    if (!school) {
      return next(new AppError('School not found', 404));
    }
    
    res.status(200).json({
      status: 'success',
      message: 'Razorpay configuration updated successfully',
      data: {
        isConfigured: true
      }
    });
  })
);

// Toggle Razorpay status
router.patch('/razorpay-config/toggle', requireSchoolId, catchAsync(async (req, res, next) => {
  const school = await School.findById(req.schoolId);
  
  if (!school) {
    return next(new AppError('School not found', 404));
  }
  
  if (!school.razorpayConfig || !school.razorpayConfig.keyId) {
    return next(new AppError('Razorpay credentials not configured', 400));
  }
  
  school.razorpayConfig.isActive = !school.razorpayConfig.isActive;
  await school.save();
  
  res.status(200).json({
    status: 'success',
    message: `Razorpay ${school.razorpayConfig.isActive ? 'enabled' : 'disabled'} successfully`,
    data: {
      isConfigured: school.razorpayConfig.isActive
    }
  });
}));

module.exports = router;