const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const adminSchema = new mongoose.Schema({
  // Multi-tenant reference
  schoolId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    required: true,
    index: true
  },
  
  // Admin identification
  adminId: {
    type: String,
    required: true,
    trim: true
  },
  
  // Personal information
  name: {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true }
  },
  
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  
  password: {
    type: String,
    required: true,
    minlength: 8,
    select: false // Don't include password in queries by default
  },
  
  // Contact information
  phone: {
    type: String,
    required: true,
    trim: true
  },
  
  // Role and permissions
  role: {
    type: String,
    enum: ['super_admin', 'admin', 'fee_manager', 'accountant'],
    default: 'admin'
  },
  
  permissions: [{
    type: String,
    enum: [
      'manage_students',
      'manage_fees', 
      'view_payments',
      'manage_fee_structures',
      'generate_reports',
      'manage_school_settings',
      'manage_admins'
    ]
  }],
  
  // Status
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Authentication
  lastLogin: Date,
  passwordChangedAt: Date,
  
  // Contact preferences
  notifications: {
    email: { type: Boolean, default: true },
    sms: { type: Boolean, default: false }
  }
}, {
  timestamps: true
});

// Compound indexes for multi-tenancy
adminSchema.index({ schoolId: 1, adminId: 1 }, { unique: true });
adminSchema.index({ schoolId: 1, email: 1 }, { unique: true });
adminSchema.index({ schoolId: 1, isActive: 1 });

// Hash password before saving
adminSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  
  this.password = await bcrypt.hash(this.password, 12);
  this.passwordChangedAt = Date.now() - 1000; // Subtract 1 second
  next();
});

// Compare password method
adminSchema.methods.correctPassword = async function(candidatePassword, userPassword) {
  return await bcrypt.compare(candidatePassword, userPassword);
};

// Check if password was changed after JWT was issued
adminSchema.methods.changedPasswordAfter = function(JWTTimestamp) {
  if (this.passwordChangedAt) {
    const changedTimestamp = parseInt(
      this.passwordChangedAt.getTime() / 1000,
      10
    );
    return JWTTimestamp < changedTimestamp;
  }
  return false;
};

// Virtual for full name
adminSchema.virtual('fullName').get(function() {
  return `${this.name.firstName} ${this.name.lastName}`;
});

// Default permissions based on role
adminSchema.pre('save', function(next) {
  if (this.isNew && this.permissions.length === 0) {
    switch (this.role) {
      case 'super_admin':
        this.permissions = [
          'manage_students', 'manage_fees', 'view_payments',
          'manage_fee_structures', 'generate_reports', 
          'manage_school_settings', 'manage_admins'
        ];
        break;
      case 'admin':
        this.permissions = [
          'manage_students', 'manage_fees', 'view_payments',
          'manage_fee_structures', 'generate_reports'
        ];
        break;
      case 'fee_manager':
        this.permissions = ['manage_fees', 'view_payments', 'manage_fee_structures'];
        break;
      case 'accountant':
        this.permissions = ['view_payments', 'generate_reports'];
        break;
    }
  }
  next();
});

// Ensure virtual fields are serialized
adminSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Admin', adminSchema);