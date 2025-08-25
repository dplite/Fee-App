const mongoose = require('mongoose');

const studentFeesSchema = new mongoose.Schema({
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
  
  feeStructureId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'FeeStructure',
    required: true
  },
  
  // Academic context
  academicYear: {
    type: String,
    required: true
  },
  
  term: {
    type: String,
    enum: ['term1', 'term2', 'term3', 'annual'],
    default: 'annual'
  },
  
  // Fee amounts
  totalAmount: {
    type: Number,
    required: true,
    min: 0
  },
  
  paidAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  pendingAmount: {
    type: Number,
    required: true,
    min: 0
  },
  
  lateFeeAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  discountAmount: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Payment tracking
  status: {
    type: String,
    enum: ['pending', 'partial', 'paid', 'overdue', 'waived'],
    default: 'pending'
  },
  
  dueDate: {
    type: Date,
    required: true
  },
  
  lastPaymentDate: Date,
  
  // Razorpay integration
  razorpayOrderId: String,
  
  // Payment installments (if applicable)
  installments: [{
    installmentNumber: Number,
    amount: Number,
    dueDate: Date,
    paidDate: Date,
    status: {
      type: String,
      enum: ['pending', 'paid'],
      default: 'pending'
    }
  }],
  
  // Remarks and notes
  remarks: String,
  
  // Metadata
  generatedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin'
  }
}, {
  timestamps: true
});

// Compound indexes for multi-tenancy and queries
studentFeesSchema.index({ 
  schoolId: 1, 
  studentId: 1, 
  academicYear: 1, 
  feeStructureId: 1 
}, { unique: true });

studentFeesSchema.index({ schoolId: 1, status: 1 });
studentFeesSchema.index({ schoolId: 1, dueDate: 1 });
studentFeesSchema.index({ schoolId: 1, studentId: 1, status: 1 });

// Pre-save middleware to calculate pending amount
studentFeesSchema.pre('save', function(next) {
  this.pendingAmount = this.totalAmount - this.paidAmount + this.lateFeeAmount - this.discountAmount;
  
  // Update status based on payment
  if (this.paidAmount === 0) {
    this.status = this.dueDate < new Date() ? 'overdue' : 'pending';
  } else if (this.paidAmount >= this.totalAmount + this.lateFeeAmount - this.discountAmount) {
    this.status = 'paid';
  } else {
    this.status = 'partial';
  }
  
  next();
});

// Method to check if fee is overdue
studentFeesSchema.methods.isOverdue = function() {
  return this.dueDate < new Date() && this.status !== 'paid';
};

// Method to calculate days overdue
studentFeesSchema.methods.getDaysOverdue = function() {
  if (!this.isOverdue()) return 0;
  const today = new Date();
  const diffTime = today.getTime() - this.dueDate.getTime();
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

// Method to calculate total payable amount (including late fees)
studentFeesSchema.methods.getTotalPayableAmount = function() {
  return this.totalAmount + this.lateFeeAmount - this.discountAmount;
};

module.exports = mongoose.model('StudentFees', studentFeesSchema);