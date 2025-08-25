const express = require('express');
const mongoose = require('mongoose');
const { StudentFees, Payment, FeeStructure } = require('../models');
const { catchAsync, AppError } = require('../middleware/error');
const { protect, restrictToSchool } = require('../middleware/auth');

const router = express.Router();

// Protect all routes - require authentication
router.use(protect);

// Get student's fee dashboard (pending, paid, overdue fees)
router.get('/dashboard', restrictToSchool, catchAsync(async (req, res, next) => {
  const studentId = req.user._id;
  const schoolId = req.schoolId;
  
  // Get current academic year from school settings or use current year
  const currentAcademicYear = req.user.academicYear;

  // Aggregate pipeline for comprehensive fee data
  const feeStats = await StudentFees.aggregate([
    {
      $match: {
        schoolId: new mongoose.Types.ObjectId(schoolId),
        studentId: new mongoose.Types.ObjectId(studentId),
        academicYear: currentAcademicYear
      }
    },
    {
      $lookup: {
        from: 'feestructures',
        localField: 'feeStructureId',
        foreignField: '_id',
        as: 'feeStructure'
      }
    },
    {
      $unwind: '$feeStructure'
    },
    {
      $addFields: {
        isOverdue: {
          $and: [
            { $lt: ['$dueDate', new Date()] },
            { $ne: ['$status', 'paid'] }
          ]
        },
        daysOverdue: {
          $cond: {
            if: {
              $and: [
                { $lt: ['$dueDate', new Date()] },
                { $ne: ['$status', 'paid'] }
              ]
            },
            then: {
              $ceil: {
                $divide: [
                  { $subtract: [new Date(), '$dueDate'] },
                  1000 * 60 * 60 * 24
                ]
              }
            },
            else: 0
          }
        }
      }
    },
    {
      $group: {
        _id: null,
        totalFees: { $sum: 1 },
        totalAmount: { $sum: '$totalAmount' },
        paidAmount: { $sum: '$paidAmount' },
        pendingAmount: { $sum: '$pendingAmount' },
        lateFeeAmount: { $sum: '$lateFeeAmount' },
        pendingFees: {
          $sum: {
            $cond: [{ $eq: ['$status', 'pending'] }, 1, 0]
          }
        },
        paidFees: {
          $sum: {
            $cond: [{ $eq: ['$status', 'paid'] }, 1, 0]
          }
        },
        overdueFees: {
          $sum: {
            $cond: ['$isOverdue', 1, 0]
          }
        },
        fees: {
          $push: {
            id: '$_id',
            feeType: '$feeStructure.feeType',
            feeTitle: '$feeStructure.feeTitle',
            totalAmount: '$totalAmount',
            paidAmount: '$paidAmount',
            pendingAmount: '$pendingAmount',
            lateFeeAmount: '$lateFeeAmount',
            status: '$status',
            dueDate: '$dueDate',
            isOverdue: '$isOverdue',
            daysOverdue: '$daysOverdue',
            lastPaymentDate: '$lastPaymentDate'
          }
        }
      }
    }
  ]);

  const dashboard = feeStats[0] || {
    totalFees: 0,
    totalAmount: 0,
    paidAmount: 0,
    pendingAmount: 0,
    lateFeeAmount: 0,
    pendingFees: 0,
    paidFees: 0,
    overdueFees: 0,
    fees: []
  };

  res.status(200).json({
    status: 'success',
    data: {
      dashboard: {
        summary: {
          totalFees: dashboard.totalFees,
          totalAmount: dashboard.totalAmount,
          paidAmount: dashboard.paidAmount,
          pendingAmount: dashboard.pendingAmount,
          lateFeeAmount: dashboard.lateFeeAmount,
          pendingFees: dashboard.pendingFees,
          paidFees: dashboard.paidFees,
          overdueFees: dashboard.overdueFees
        },
        fees: dashboard.fees
      }
    }
  });
}));

// Get pending fees (for payment)
router.get('/pending', restrictToSchool, catchAsync(async (req, res, next) => {
  const studentId = req.user._id;
  const schoolId = req.schoolId;

  const pendingFees = await StudentFees.find({
    schoolId,
    studentId,
    status: { $in: ['pending', 'partial', 'overdue'] }
  })
  .populate('feeStructureId', 'feeType feeTitle description frequency')
  .sort({ dueDate: 1 });

  // Calculate late fees for overdue amounts
  const feesWithLateFee = pendingFees.map(fee => {
    const isOverdue = fee.isOverdue();
    const daysOverdue = fee.getDaysOverdue();
    const totalPayable = fee.getTotalPayableAmount();
    
    return {
      id: fee._id,
      feeType: fee.feeStructureId.feeType,
      feeTitle: fee.feeStructureId.feeTitle,
      description: fee.feeStructureId.description,
      totalAmount: fee.totalAmount,
      paidAmount: fee.paidAmount,
      pendingAmount: fee.pendingAmount,
      lateFeeAmount: fee.lateFeeAmount,
      totalPayable,
      dueDate: fee.dueDate,
      status: fee.status,
      isOverdue,
      daysOverdue
    };
  });

  res.status(200).json({
    status: 'success',
    results: feesWithLateFee.length,
    data: {
      pendingFees: feesWithLateFee
    }
  });
}));

// Get payment history
router.get('/payments', restrictToSchool, catchAsync(async (req, res, next) => {
  const studentId = req.user._id;
  const schoolId = req.schoolId;
  const { page = 1, limit = 10, academicYear } = req.query;

  // Build match criteria
  const matchCriteria = {
    schoolId,
    studentId,
    paymentStatus: 'captured'
  };

  // If academic year is specified, join with StudentFees to filter
  let pipeline = [
    { $match: matchCriteria },
    {
      $lookup: {
        from: 'studentfees',
        localField: 'studentFeeId',
        foreignField: '_id',
        as: 'studentFee'
      }
    },
    { $unwind: '$studentFee' },
    {
      $lookup: {
        from: 'feestructures',
        localField: 'studentFee.feeStructureId',
        foreignField: '_id',
        as: 'feeStructure'
      }
    },
    { $unwind: '$feeStructure' }
  ];

  // Add academic year filter if specified
  if (academicYear) {
    pipeline.push({
      $match: {
        'studentFee.academicYear': academicYear
      }
    });
  }

  // Add pagination and sorting
  pipeline.push(
    { $sort: { paymentDate: -1 } },
    { $skip: (page - 1) * limit },
    { $limit: parseInt(limit) },
    {
      $project: {
        id: '$_id',
        paymentAmount: 1,
        paymentDate: 1,
        paymentMethod: 1,
        receiptNumber: 1,
        razorpayPaymentId: 1,
        feeType: '$feeStructure.feeType',
        feeTitle: '$feeStructure.feeTitle',
        academicYear: '$studentFee.academicYear',
        feeBreakdown: 1
      }
    }
  );

  const payments = await Payment.aggregate(pipeline);

  // Get total count for pagination
  const totalPayments = await Payment.countDocuments(matchCriteria);

  res.status(200).json({
    status: 'success',
    results: payments.length,
    totalPages: Math.ceil(totalPayments / limit),
    currentPage: parseInt(page),
    data: {
      payments
    }
  });
}));

// Get specific fee details
router.get('/:feeId', restrictToSchool, catchAsync(async (req, res, next) => {
  const { feeId } = req.params;
  const studentId = req.user._id;
  const schoolId = req.schoolId;

  const fee = await StudentFees.findOne({
    _id: feeId,
    schoolId,
    studentId
  }).populate('feeStructureId');

  if (!fee) {
    return next(new AppError('Fee not found', 404));
  }

  // Get payment history for this specific fee
  const payments = await Payment.find({
    schoolId,
    studentId,
    studentFeeId: feeId,
    paymentStatus: 'captured'
  }).sort({ paymentDate: -1 });

  const feeDetails = {
    id: fee._id,
    feeType: fee.feeStructureId.feeType,
    feeTitle: fee.feeStructureId.feeTitle,
    description: fee.feeStructureId.description,
    totalAmount: fee.totalAmount,
    paidAmount: fee.paidAmount,
    pendingAmount: fee.pendingAmount,
    lateFeeAmount: fee.lateFeeAmount,
    discountAmount: fee.discountAmount,
    status: fee.status,
    dueDate: fee.dueDate,
    academicYear: fee.academicYear,
    isOverdue: fee.isOverdue(),
    daysOverdue: fee.getDaysOverdue(),
    totalPayable: fee.getTotalPayableAmount(),
    payments: payments.map(payment => ({
      id: payment._id,
      amount: payment.paymentAmount,
      date: payment.paymentDate,
      method: payment.paymentMethod,
      receiptNumber: payment.receiptNumber,
      razorpayPaymentId: payment.razorpayPaymentId
    }))
  };

  res.status(200).json({
    status: 'success',
    data: {
      fee: feeDetails
    }
  });
}));

// Get fee structure for student's class
router.get('/structure/current', restrictToSchool, catchAsync(async (req, res, next) => {
  const schoolId = req.schoolId;
  const studentClass = req.user.class;
  const academicYear = req.user.academicYear;

  const feeStructures = await FeeStructure.find({
    schoolId,
    class: studentClass,
    academicYear,
    isActive: true
  }).sort({ feeType: 1, dueDate: 1 });

  res.status(200).json({
    status: 'success',
    results: feeStructures.length,
    data: {
      feeStructures: feeStructures.map(fee => ({
        id: fee._id,
        feeType: fee.feeType,
        feeTitle: fee.feeTitle,
        description: fee.description,
        amount: fee.amount,
        frequency: fee.frequency,
        dueDate: fee.dueDate,
        isMandatory: fee.isMandatory,
        lateFeePenalty: fee.lateFeePenalty,
        lateFeeType: fee.lateFeeType,
        gracePeriodDays: fee.gracePeriodDays
      }))
    }
  });
}));

module.exports = router;