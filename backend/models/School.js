const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  schoolId: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  schoolName: {
    type: String,
    required: true,
    trim: true
  },
  schoolCode: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    uppercase: true
  },
  address: {
    street: String,
    city: String,
    state: String,
    zipCode: String,
    country: { type: String, default: 'India' }
  },
  contactInfo: {
    email: {
      type: String,
      required: true,
      lowercase: true
    },
    phone: String,
    website: String
  },
  logo: {
    type: String, // URL to logo image
    default: null
  },
  establishedYear: Number,
  
  // Subscription and billing
  subscriptionPlan: {
    type: String,
    enum: ['basic', 'standard', 'premium'],
    default: 'basic'
  },
  isActive: {
    type: Boolean,
    default: true
  },
  
  // Razorpay configuration (encrypted)
  razorpayConfig: {
    keyId: String, // Will be encrypted
    keySecret: String, // Will be encrypted
    webhookSecret: String, // Will be encrypted
    isActive: { type: Boolean, default: false }
  },
  
  // Settings
  settings: {
    academicYear: {
      type: String,
      default: new Date().getFullYear() + '-' + (new Date().getFullYear() + 1)
    },
    currency: { type: String, default: 'INR' },
    timezone: { type: String, default: 'Asia/Kolkata' },
    lateFeePenaltyPercent: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Indexes for better performance
schoolSchema.index({ schoolCode: 1 });
schoolSchema.index({ isActive: 1 });

module.exports = mongoose.model('School', schoolSchema);