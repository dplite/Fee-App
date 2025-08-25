const express = require('express');
const mongoose = require('mongoose');
const { body, validationResult } = require('express-validator');
const { StudentFees, Payment, RazorpayOrder, School } = require('../models');
const { catchAsync, AppError } = require('../middleware/error');
const { protect, restrictToSchool } = require('../middleware/auth');
const {
  createRazorpayOrder,
  verifyPaymentSignature,
  verifyWebhookSignature,
  generateReceiptNumber,
  validateAmount,
  fetchPaymentDetails
} = require('../utils/razorpay');

const router = express.Router();

// Protect all routes except webhooks
router.use('/webhook', express.raw({ type: 'application/json' })); // For webhook verification

// All other routes require authentication
router.use(protect);

// Create payment order
router.post('/create-order',
  restrictToSchool,
  [
    body('feeIds').isArray({ min: 1 }).withMessage('At least one fee must be selected'),
    body('feeIds.*').isMongoId().withMessage('Invalid fee ID format')
  ],
  catchAsync(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Validation failed',
        errors: errors.array().map(err => err.msg)
      });
    }

    const { feeIds } = req.body;
    const studentId = req.user._id;
    const schoolId = req.schoolId;

    // Get school with Razorpay configuration
    const school = await School.findById(schoolId);
    if (!school || !school.razorpayConfig || !school.razorpayConfig.isActive) {
      return next(new AppError('Payment gateway not configured for this school', 400));
    }

    // Fetch and validate selected fees
    const fees = await StudentFees.find({
      _id: { $in: feeIds },
      schoolId,
      studentId,
      status: { $in: ['pending', 'partial', 'overdue'] }
    }).populate('feeStructureId');

    if (fees.length !== feeIds.length) {
      return next(new AppError('One or more fees not found or already paid', 400));
    }

    // Calculate total amount
    let totalAmount = 0;
    const feeDetails = [];

    for (const fee of fees) {
      const payableAmount = fee.getTotalPayableAmount();
      totalAmount += payableAmount;
      
      feeDetails.push({
        feeId: fee._id,
        feeType: fee.feeStructureId.feeType,
        feeTitle: fee.feeStructureId.feeTitle,
        amount: payableAmount
      });
    }

    // Validate total amount
    validateAmount(totalAmount);

    // Generate receipt number
    const receipt = generateReceiptNumber(school.schoolCode);

    // Create Razorpay order
    const orderData = {
      amount: totalAmount,
      currency: school.settings.currency || 'INR',
      receipt,
      notes: {
        student_id: req.user.studentId,
        student_name: req.user.fullName,
        school_id: school.schoolId,
        fee_count: fees.length,
        academic_year: req.user.academicYear
      }
    };

    try {
      const razorpayOrder = await createRazorpayOrder(school, orderData);

      // Get the decrypted Razorpay key ID for frontend use
      const encryptionKey = process.env.ENCRYPTION_KEY;
      const { decrypt } = require('../utils/razorpay');
      const razorpayKeyId = decrypt(school.razorpayConfig.keyId, encryptionKey);

      // Save order in database
      const dbOrder = await RazorpayOrder.create({
        schoolId,
        studentId,
        studentFeeIds: feeIds,
        orderId: razorpayOrder.id,
        amount: totalAmount,
        currency: orderData.currency,
        receipt,
        notes: orderData.notes,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000) // 30 minutes expiry
      });

      // Prepare response for frontend
      const response = {
        orderId: razorpayOrder.id,
        amount: totalAmount,
        currency: orderData.currency,
        name: school.schoolName,
        description: `Fee payment for ${feeDetails.length} fee(s)`,
        image: school.logo,
        razorpayKeyId, // Include key ID for frontend
        prefill: {
          name: req.user.fullName,
          email: req.user.email,
          contact: req.user.parentContact.phone
        },
        notes: orderData.notes,
        theme: {
          color: '#3399cc'
        },
        feeDetails
      };

      res.status(201).json({
        status: 'success',
        data: {
          order: {
            ...response,
            dbOrderId: dbOrder._id // Include dbOrderId in the order object itself
          },
          dbOrderId: dbOrder._id, // Keep for backward compatibility
          // Additional debugging info
          debug: {
            razorpayOrderId: razorpayOrder.id,
            databaseOrderId: dbOrder._id.toString(),
            studentId: studentId.toString(),
            schoolId: schoolId.toString()
          }
        }
      });

    } catch (error) {
      return next(new AppError(`Failed to create payment order: ${error.message}`, 500));
    }
  })
);

// Verify payment
router.post('/verify',
  restrictToSchool,
  [
    body('razorpay_order_id').notEmpty().withMessage('Order ID is required'),
    body('razorpay_payment_id').notEmpty().withMessage('Payment ID is required'),
    body('razorpay_signature').notEmpty().withMessage('Payment signature is required'),
    body('dbOrderId').isMongoId().withMessage('Invalid database order ID')
  ],
  catchAsync(async (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        status: 'fail',
        message: 'Validation failed',
        errors: errors.array().map(err => err.msg)
      });
    }

    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      dbOrderId
    } = req.body;

    const studentId = req.user._id;
    const schoolId = req.schoolId;

    // Get school and order
    // Try to find order with the provided dbOrderId first
    let order = await RazorpayOrder.findOne({
      _id: dbOrderId,
      schoolId,
      studentId,
      orderId: razorpay_order_id
    });

    // If not found, try to find by Razorpay order ID and auto-correct the dbOrderId
    if (!order) {
      console.log('🔍 Order not found with provided dbOrderId, searching by Razorpay order ID...');
      
      order = await RazorpayOrder.findOne({
        orderId: razorpay_order_id,
        schoolId,
        studentId
      });
      
      if (order) {
        console.log(`✅ Found order with correct dbOrderId: ${order._id}`);
        console.log(`⚠️  You provided: ${dbOrderId}, but correct ID is: ${order._id}`);
        
        // Log this for future debugging
        console.log('📝 Order ID correction:', {
          provided_dbOrderId: dbOrderId,
          correct_dbOrderId: order._id.toString(),
          razorpay_order_id,
          student: req.user.email
        });
      }
    }

    // Get school
    const school = await School.findById(schoolId);
    if (!school) {
      return next(new AppError('School not found', 404));
    }

    if (!order) {
      // Enhanced debugging for order not found
      console.log('⚠️ Order not found - Debug info:', {
        dbOrderId,
        razorpay_order_id,
        studentId: studentId.toString(),
        schoolId: schoolId.toString()
      });
      
      // Check if order exists with different criteria
      const orderByRazorpayId = await RazorpayOrder.findOne({ orderId: razorpay_order_id });
      const orderByDbId = await RazorpayOrder.findOne({ _id: dbOrderId });
      
      if (orderByRazorpayId && orderByRazorpayId.studentId.toString() !== studentId.toString()) {
        return next(new AppError(`Order found but belongs to different student. Use /api/payments/debug-verification to get correct details.`, 403));
      }
      
      if (orderByDbId && orderByDbId.orderId !== razorpay_order_id) {
        return next(new AppError(`Database order ID found but Razorpay order ID mismatch. Expected: ${orderByDbId.orderId}, Got: ${razorpay_order_id}`, 400));
      }
      
      return next(new AppError('Order not found. Use /api/payments/debug-verification endpoint to troubleshoot.', 404));
    }

    if (order.status === 'paid') {
      return next(new AppError('Payment already verified', 400));
    }

    if (order.isExpired()) {
      await order.markFailed('Order expired');
      return next(new AppError('Order has expired', 400));
    }

    // Verify payment signature
    const isValidSignature = verifyPaymentSignature(school, {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature
    });

    if (!isValidSignature) {
      await order.markFailed('Invalid signature');
      return next(new AppError('Payment verification failed', 400));
    }

    // Start transaction for atomic updates
    const session = await mongoose.startSession();
    session.startTransaction();

    try {
      // Fetch payment details from Razorpay
      const paymentDetails = await fetchPaymentDetails(school, razorpay_payment_id);

      if (paymentDetails.status !== 'captured') {
        throw new Error('Payment not captured');
      }

      // Update order status
      await order.markPaid(razorpay_payment_id, razorpay_signature);

      // Get all fees for this order
      const fees = await StudentFees.find({
        _id: { $in: order.studentFeeIds },
        schoolId,
        studentId
      }).populate('feeStructureId');

      // Create payment records and update fee status
      const payments = [];
      
      for (const fee of fees) {
        const payableAmount = fee.getTotalPayableAmount();
        
        // Generate receipt number manually
        const year = new Date().getFullYear();
        const month = String(new Date().getMonth() + 1).padStart(2, '0');
        const timestamp = Date.now();
        const random = Math.random().toString(36).substring(2, 8).toUpperCase();
        const receiptNumber = `${school.schoolCode}_${year}_${month}_${timestamp}_${random}`;
        
        // Create payment record
        const payment = new Payment({
          schoolId,
          studentId,
          studentFeeId: fee._id,
          paymentAmount: payableAmount,
          currency: order.currency,
          razorpayPaymentId: razorpay_payment_id,
          razorpayOrderId: order.orderId,
          razorpaySignature: razorpay_signature,
          paymentMethod: paymentDetails.method,
          paymentStatus: 'captured',
          transactionId: paymentDetails.id,
          receiptNumber, // Manually set receipt number
          feeBreakdown: [{
            feeType: fee.feeStructureId.feeType,
            amount: payableAmount,
            description: fee.feeStructureId.feeTitle
          }]
        });

        await payment.save({ session });
        payments.push(payment);

        // Update fee status
        fee.paidAmount += payableAmount;
        fee.status = 'paid';
        fee.lastPaymentDate = new Date();
        
        await fee.save({ session });
      }

      await session.commitTransaction();

      // Return success response
      res.status(200).json({
        status: 'success',
        message: 'Payment verified and processed successfully',
        data: {
          payments: payments.map(p => ({
            id: p._id,
            amount: p.paymentAmount,
            receiptNumber: p.receiptNumber,
            paymentDate: p.paymentDate,
            method: p.paymentMethod
          })),
          orderId: razorpay_order_id,
          paymentId: razorpay_payment_id
        }
      });

    } catch (error) {
      await session.abortTransaction();
      await order.markFailed(error.message);
      
      return next(new AppError(`Payment processing failed: ${error.message}`, 500));
    } finally {
      session.endSession();
    }
  })
);

// Handle payment failure
router.post('/failure',
  restrictToSchool,
  [
    body('razorpay_order_id').notEmpty().withMessage('Order ID is required'),
    body('dbOrderId').isMongoId().withMessage('Invalid database order ID')
  ],
  catchAsync(async (req, res, next) => {
    const { razorpay_order_id, dbOrderId, error } = req.body;
    const studentId = req.user._id;
    const schoolId = req.schoolId;

    const order = await RazorpayOrder.findOne({
      _id: dbOrderId,
      schoolId,
      studentId,
      orderId: razorpay_order_id
    });

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    await order.markFailed(error?.description || 'Payment failed');

    res.status(200).json({
      status: 'success',
      message: 'Payment failure recorded'
    });
  })
);

// Get payment status by database order ID
router.get('/status/:orderId',
  restrictToSchool,
  catchAsync(async (req, res, next) => {
    const { orderId } = req.params;
    const studentId = req.user._id;
    const schoolId = req.schoolId;

    const order = await RazorpayOrder.findOne({
      _id: orderId,
      schoolId,
      studentId
    });

    if (!order) {
      return next(new AppError('Order not found', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        order: order.getOrderSummary()
      }
    });
  })
);

// Debug payment verification issues
router.post('/debug-verification',
  restrictToSchool,
  [
    body('razorpay_order_id').notEmpty().withMessage('Order ID is required'),
    body('dbOrderId').optional().isMongoId().withMessage('Invalid database order ID format')
  ],
  catchAsync(async (req, res, next) => {
    const { razorpay_order_id, dbOrderId } = req.body;
    const studentId = req.user._id;
    const schoolId = req.schoolId;

    console.log('🔍 Payment Verification Debug:', {
      razorpay_order_id,
      dbOrderId,
      studentId: studentId.toString(),
      schoolId: schoolId.toString()
    });

    // Find order by Razorpay order ID first
    const orderByRazorpayId = await RazorpayOrder.findOne({
      orderId: razorpay_order_id,
      schoolId
    });

    // Find order by database ID if provided
    let orderByDbId = null;
    if (dbOrderId) {
      orderByDbId = await RazorpayOrder.findOne({
        _id: dbOrderId,
        schoolId
      });
    }

    // Check if order belongs to current student
    const orderForStudent = await RazorpayOrder.findOne({
      orderId: razorpay_order_id,
      schoolId,
      studentId
    });

    // Get all orders for this Razorpay order ID (across all students)
    const allMatchingOrders = await RazorpayOrder.find({
      orderId: razorpay_order_id
    }).populate('studentId', 'name email studentId');

    res.status(200).json({
      status: 'success',
      debug: {
        razorpay_order_id,
        provided_dbOrderId: dbOrderId,
        current_student: {
          id: studentId.toString(),
          name: req.user.fullName,
          email: req.user.email
        },
        current_school: schoolId.toString(),
        orders_found: {
          by_razorpay_id: orderByRazorpayId ? {
            dbOrderId: orderByRazorpayId._id,
            studentId: orderByRazorpayId.studentId,
            status: orderByRazorpayId.status,
            amount: orderByRazorpayId.amount
          } : null,
          by_db_id: orderByDbId ? {
            razorpay_order_id: orderByDbId.orderId,
            studentId: orderByDbId.studentId,
            status: orderByDbId.status,
            amount: orderByDbId.amount
          } : null,
          for_current_student: orderForStudent ? {
            dbOrderId: orderForStudent._id,
            status: orderForStudent.status,
            amount: orderForStudent.amount
          } : null,
          all_matching: allMatchingOrders.map(order => ({
            dbOrderId: order._id,
            studentId: order.studentId._id,
            studentName: order.studentId.name,
            studentEmail: order.studentId.email,
            status: order.status,
            amount: order.amount
          }))
        },
        recommended_action: orderForStudent ? 
          `Use dbOrderId: ${orderForStudent._id}` : 
          'Order not found for current student - check if order belongs to different student'
      }
    });
  })
);
// Get correct database order ID for a Razorpay order ID (simplified version)
router.get('/get-db-order-id/:razorpayOrderId',
  restrictToSchool,
  catchAsync(async (req, res, next) => {
    const { razorpayOrderId } = req.params;
    const studentId = req.user._id;
    const schoolId = req.schoolId;

    const order = await RazorpayOrder.findOne({
      orderId: razorpayOrderId,
      schoolId,
      studentId
    });

    if (!order) {
      return next(new AppError('Order not found for this Razorpay order ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        dbOrderId: order._id,
        razorpayOrderId: order.orderId,
        amount: order.amount,
        status: order.status,
        message: 'Use this dbOrderId for payment verification'
      }
    });
  })
);

router.get('/find-order/:razorpayOrderId',
  restrictToSchool,
  catchAsync(async (req, res, next) => {
    const { razorpayOrderId } = req.params;
    const studentId = req.user._id;
    const schoolId = req.schoolId;

    const order = await RazorpayOrder.findOne({
      orderId: razorpayOrderId,
      schoolId,
      studentId
    });

    if (!order) {
      return next(new AppError('Order not found for this Razorpay order ID', 404));
    }

    res.status(200).json({
      status: 'success',
      data: {
        dbOrderId: order._id,
        order: order.getOrderSummary(),
        message: 'Use this dbOrderId for payment verification'
      }
    });
  })
);

// Webhook endpoint (unprotected)
router.post('/webhook', catchAsync(async (req, res, next) => {
  const signature = req.headers['x-razorpay-signature'];
  const payload = req.body;

  // Note: This is a simplified webhook handler
  // In production, you should handle all webhook events properly
  
  res.status(200).json({ status: 'received' });
}));

module.exports = router;