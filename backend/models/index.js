// Export all models for easy importing
const School = require('./School');
const Student = require('./Student');
const Admin = require('./Admin');
const FeeStructure = require('./FeeStructure');
const StudentFees = require('./StudentFees');
const Payment = require('./Payment');
const RazorpayOrder = require('./RazorpayOrder');

module.exports = {
  School,
  Student,
  Admin,
  FeeStructure,
  StudentFees,
  Payment,
  RazorpayOrder
};