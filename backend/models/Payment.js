const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  // Multi-tenant reference
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
  },
  
  // References
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Student',
    required: true,
    index: true
  },
  
  studentFeeId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentFees',
    required: true
  },
  
  // Payment details
  paymentAmount: {
    type: Number,
    required: true,
    min: 0
  },
  
  currency: {
    type: String,
    default: 'INR'
  },
  
  paymentDate: {
    type: Date,
    default: Date.now
  },
  
  // Razorpay integration
  razorpayPaymentId: {
    type: String,
    unique: true,
    sparse: true // Allows null values but ensures uniqueness for non-null values
  },
  
  razorpayOrderId: String,
  
  razorpaySignature: String,
  
  // Payment method details
  paymentMethod: {
    type: String,
    enum: ['card', 'netbanking', 'wallet', 'upi', 'cash', 'cheque', 'bank_transfer'],
    required: true
  },
  
  paymentGateway: {
    type: String,
    enum: ['razorpay', 'manual'],
    default: 'razorpay'
  },
  
  // Payment status
  paymentStatus: {
    type: String,
    enum: ['created', 'authorized', 'captured', 'failed', 'cancelled', 'refunded'],
    default: 'created'
  },
  
  // Transaction details
  transactionId: {
    type: String,
    unique: true,
    sparse: true
  },
  
  receiptNumber: {
    type: String,
    required: true,
    unique: true
  },
  
  // Manual payment details (for cash/cheque)
  manualPaymentDetails: {
    collectedBy: String, // Name of the person who collected
    chequeNumber: String,
    chequeDate: Date,
    bankName: String,
    chequeStatus: {
      type: String,
      enum: ['pending', 'cleared', 'bounced'],
      default: 'pending'
    }
  },
  
  // Refund details
  refundDetails: {
    refundId: String,
    refundAmount: Number,
    refundDate: Date,
    refundReason: String,
    refundStatus: {
      type: String,
      enum: ['pending', 'processed', 'failed']
    }
  },
  
  // Metadata
  remarks: String,
  
  processedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  },
  
  // Fee breakdown (what this payment covers)
  feeBreakdown: [{
    feeType: String,
    amount: Number,
    description: String
  }]
}, {
  timestamps: true
});

// Indexes for efficient queries
paymentSchema.index({ schoolId: 1, studentId: 1 });
paymentSchema.index({ schoolId: 1, paymentStatus: 1 });
paymentSchema.index({ schoolId: 1, paymentDate: -1 });
paymentSchema.index({ razorpayPaymentId: 1 });
paymentSchema.index({ receiptNumber: 1 });

// Pre-save middleware to generate receipt number
paymentSchema.pre('save', async function(next) {
  if (!this.receiptNumber) {
    try {
      const school = await mongoose.model('School').findById(this.schoolId);
      if (!school) {
        return next(new Error('School not found for receipt generation'));
      }
      
      const year = new Date().getFullYear();
      const month = String(new Date().getMonth() + 1).padStart(2, '0');
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(2, 8).toUpperCase();
      
      // Generate receipt number: SCHOOL_CODE_YYYY_MM_TIMESTAMP_RANDOM
      this.receiptNumber = `${school.schoolCode}_${year}_${month}_${timestamp}_${random}`;
    } catch (error) {
      return next(new Error(`Receipt generation failed: ${error.message}`));
    }
  }
  next();
});

// Method to check if payment can be refunded
paymentSchema.methods.canRefund = function() {
  return this.paymentStatus === 'captured' && !this.refundDetails;
};

// Method to get payment summary
paymentSchema.methods.getSummary = function() {
  return {
    amount: this.paymentAmount,
    method: this.paymentMethod,
    status: this.paymentStatus,
    date: this.paymentDate,
    receipt: this.receiptNumber
  };
};

module.exports = mongoose.model('Payment', paymentSchema);