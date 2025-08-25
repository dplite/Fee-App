const mongoose = require('mongoose');

const feeStructureSchema = new mongoose.Schema({
  // Multi-tenant reference
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
  },
  
  // Fee identification
  feeType: {
    type: String,
    required: true,
    trim: true,
    enum: [
      'tuition',
      'library',
      'laboratory',
      'sports',
      'transport',
      'exam',
      'development',
      'computer',
      'activity',
      'other'
    ]
  },
  
  feeTitle: {
    type: String,
    required: true,
    trim: true
  },
  
  description: {
    type: String,
    trim: true
  },
  
  // Fee details
  amount: {
    type: Number,
    required: true,
    min: 0
  },
  
  // Applicable criteria
  class: [{
    type: String,
    required: true
  }], // Array of classes this fee applies to
  
  academicYear: {
    type: String,
    required: true
  },
  
  // Payment schedule
  frequency: {
    type: String,
    enum: ['one-time', 'monthly', 'quarterly', 'half-yearly', 'yearly'],
    default: 'one-time'
  },
  
  dueDate: {
    type: Date,
    required: true
  },
  
  // Late fee configuration
  lateFeePenalty: {
    type: Number,
    default: 0,
    min: 0
  },
  
  lateFeeType: {
    type: String,
    enum: ['fixed', 'percentage'],
    default: 'fixed'
  },
  
  // Grace period before late fee applies (in days)
  gracePeriodDays: {
    type: Number,
    default: 0,
    min: 0
  },
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  isMandatory: {
    type: Boolean,
    default: true
  },
  
  // Metadata
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Admin' // Will be created later
  }
}, {
  timestamps: true
});

// Indexes
feeStructureSchema.index({ schoolId: 1, feeType: 1, class: 1, academicYear: 1 });
feeStructureSchema.index({ schoolId: 1, isActive: 1 });
feeStructureSchema.index({ schoolId: 1, dueDate: 1 });

// Calculate late fee method
feeStructureSchema.methods.calculateLateFee = function(daysOverdue) {
  if (daysOverdue <= this.gracePeriodDays) {
    return 0;
  }
  
  const effectiveDaysOverdue = daysOverdue - this.gracePeriodDays;
  
  if (this.lateFeeType === 'percentage') {
    return (this.amount * this.lateFeePenalty) / 100;
  } else {
    return this.lateFeePenalty * effectiveDaysOverdue;
  }
};

module.exports = mongoose.model('FeeStructure', feeStructureSchema);