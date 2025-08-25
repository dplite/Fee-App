const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
const { Student } = require('./models');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 MongoDB connected for password update');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

const updatePasswords = async () => {
  try {
    // Get all students
    const students = await Student.find({});
    console.log(`📊 Found ${students.length} students to update`);

    const newPassword = 'StrongPass2024!@#';
    const hashedPassword = await bcryptjs.hash(newPassword, 12);

    // Update all students with the new password
    const result = await Student.updateMany(
      {},
      { 
        password: hashedPassword,
        passwordChangedAt: new Date(Date.now() - 1000)
      }
    );

    console.log(`✅ Updated passwords for ${result.modifiedCount} students`);
    console.log('\n🔐 New login credentials:');
    console.log('School Code: GVIS, SMCS, or BFA');
    console.log('Email: john.doe@gvis.student.com (or alice.smith@gvis.student.com)');
    console.log('Password: StrongPass2024!@#');
    console.log('\n🛡️ This password is secure and won\'t trigger browser warnings!');
    
  } catch (error) {
    console.error('❌ Password update failed:', error);
  } finally {
    mongoose.connection.close();
  }
};

const runUpdate = async () => {
  await connectDB();
  await updatePasswords();
};

// Run if called directly
if (require.main === module) {
  runUpdate();
}

module.exports = { updatePasswords };