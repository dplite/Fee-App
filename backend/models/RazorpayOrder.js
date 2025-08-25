const mongoose = require('mongoose');

const razorpayOrderSchema = new mongoose.Schema({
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
  
  studentFeeIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'StudentFees',
    required: true
  }], // Array because one order can pay multiple fees
  
  // Razorpay order details
  orderId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  
  currency: {
    type: String,
    default: 'INR'
  },
  
  status: {
    type: String,
    enum: ['created', 'attempted', 'paid', 'failed', 'cancelled'],
    default: 'created'
  },
  
  // Order metadata
  receipt: {
    type: String,
    required: true
  },
  
  notes: {
    studentName: String,
    studentId: String,
    feeTypes: [String], // Array of fee types being paid
    academicYear: String
  },
  
  // Razorpay timestamps
  createdAt: {
    type: Date,
    default: Date.now
  },
  
  expiresAt: {
    type: Date,
    required: true
  },
  
  // Payment tracking
  paymentId: String, // Set when payment is successful
  paymentSignature: String,
  
  // Webhook tracking
  webhookEvents: [{
    eventId: String,
    event: String,
    payload: mongoose.Schema.Types.Mixed,
    processedAt: Date
  }],
  
  // Failure tracking
  failureReason: String,
  
  // Processing metadata
  attempts: {
    type: Number,
    default: 0
  },
  
  lastAttemptAt: Date
}, {
  timestamps: true
});

// Indexes for efficient queries
razorpayOrderSchema.index({ schoolId: 1, studentId: 1 });
razorpayOrderSchema.index({ orderId: 1 }, { unique: true });
razorpayOrderSchema.index({ status: 1 });
razorpayOrderSchema.index({ expiresAt: 1 });
razorpayOrderSchema.index({ createdAt: -1 });

// Method to check if order is expired
razorpayOrderSchema.methods.isExpired = function() {
  return new Date() > this.expiresAt;
};

// Method to mark order as attempted
razorpayOrderSchema.methods.markAttempted = function() {
  this.status = 'attempted';
  this.attempts += 1;
  this.lastAttemptAt = new Date();
  return this.save();
};

// Method to mark order as paid
razorpayOrderSchema.methods.markPaid = function(paymentId, signature) {
  this.status = 'paid';
  this.paymentId = paymentId;
  this.paymentSignature = signature;
  return this.save();
};

// Method to mark order as failed
razorpayOrderSchema.methods.markFailed = function(reason) {
  this.status = 'failed';
  this.failureReason = reason;
  return this.save();
};

// Static method to cleanup expired orders
razorpayOrderSchema.statics.cleanupExpiredOrders = async function() {
  const result = await this.updateMany(
    { 
      expiresAt: { $lt: new Date() },
      status: { $in: ['created', 'attempted'] }
    },
    { 
      status: 'cancelled',
      failureReason: 'Order expired'
    }
  );
  return result;
};

// Method to get order summary for frontend
razorpayOrderSchema.methods.getOrderSummary = function() {
  return {
    orderId: this.orderId,
    amount: this.amount,
    currency: this.currency,
    status: this.status,
    receipt: this.receipt,
    createdAt: this.createdAt,
    expiresAt: this.expiresAt,
    notes: this.notes
  };
};

module.exports = mongoose.model('RazorpayOrder', razorpayOrderSchema);