const mongoose = require('mongoose');
const { Admin, School, FeeStructure } = require('./models');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 MongoDB connected for admin seeding');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

const seedAdminData = async () => {
  try {
    console.log('🏫 Creating admin accounts and fee structures...');
    
    // Get all schools
    const schools = await School.find({});
    console.log(`📊 Found ${schools.length} schools`);

    for (const school of schools) {
      // Create admin for each school
      const adminData = {
        schoolId: school._id,
        adminId: `${school.schoolCode}ADMIN001`,
        name: {
          firstName: 'Admin',
          lastName: school.schoolCode
        },
        email: `admin@${school.schoolCode.toLowerCase()}.edu`,
        password: 'AdminPass2024!@#',
        phone: '9876543200',
        role: 'super_admin'
      };

      // Check if admin already exists
      const existingAdmin = await Admin.findOne({
        schoolId: school._id,
        email: adminData.email
      });

      if (!existingAdmin) {
        await Admin.create(adminData);
        console.log(`✅ Created admin for ${school.schoolName}`);
      } else {
        console.log(`⚠️  Admin already exists for ${school.schoolName}`);
      }

      // Create sample fee structures
      const feeStructures = [
        {
          schoolId: school._id,
          feeType: 'tuition',
          feeTitle: 'Tuition Fee - Term 1',
          description: 'First term tuition fee',
          amount: 15000,
          class: ['10', '11', '12'],
          academicYear: '2024-25',
          frequency: 'quarterly',
          dueDate: new Date('2024-10-15'),
          lateFeePenalty: 500,
          lateFeeType: 'fixed',
          gracePeriodDays: 5,
          isMandatory: true
        },
        {
          schoolId: school._id,
          feeType: 'library',
          feeTitle: 'Library Fee',
          description: 'Annual library maintenance fee',
          amount: 2000,
          class: ['10', '11', '12'],
          academicYear: '2024-25',
          frequency: 'yearly',
          dueDate: new Date('2024-09-30'),
          lateFeePenalty: 100,
          lateFeeType: 'fixed',
          gracePeriodDays: 10,
          isMandatory: true
        },
        {
          schoolId: school._id,
          feeType: 'laboratory',
          feeTitle: 'Lab Fee - Science',
          description: 'Science laboratory usage fee',
          amount: 3000,
          class: ['11', '12'],
          academicYear: '2024-25',
          frequency: 'yearly',
          dueDate: new Date('2024-10-01'),
          lateFeePenalty: 10,
          lateFeeType: 'percentage',
          gracePeriodDays: 7,
          isMandatory: true
        },
        {
          schoolId: school._id,
          feeType: 'sports',
          feeTitle: 'Sports Fee',
          description: 'Annual sports and games fee',
          amount: 1500,
          class: ['10', '11', '12'],
          academicYear: '2024-25',
          frequency: 'yearly',
          dueDate: new Date('2024-11-15'),
          lateFeePenalty: 200,
          lateFeeType: 'fixed',
          gracePeriodDays: 15,
          isMandatory: false
        },
        {
          schoolId: school._id,
          feeType: 'exam',
          feeTitle: 'Examination Fee',
          description: 'Board examination fee',
          amount: 2500,
          class: ['10', '12'],
          academicYear: '2024-25',
          frequency: 'one-time',
          dueDate: new Date('2024-12-01'),
          lateFeePenalty: 300,
          lateFeeType: 'fixed',
          gracePeriodDays: 3,
          isMandatory: true
        }
      ];

      // Insert fee structures if they don't exist
      for (const feeStructure of feeStructures) {
        const existing = await FeeStructure.findOne({
          schoolId: school._id,
          feeType: feeStructure.feeType,
          academicYear: feeStructure.academicYear
        });

        if (!existing) {
          await FeeStructure.create(feeStructure);
          console.log(`  ✅ Created ${feeStructure.feeTitle}`);
        }
      }
    }

    console.log('🎉 Admin data seeding completed successfully!');
    console.log('\n🔐 Admin login credentials:');
    console.log('School Code: GVIS, SMCS, or BFA');
    console.log('Email: admin@gvis.edu (or admin@smcs.edu, admin@bfa.edu)');
    console.log('Password: AdminPass2024!@#');
    console.log('\n📋 Sample fee structures created for each school:');
    console.log('- Tuition Fee - Term 1 (₹15,000)');
    console.log('- Library Fee (₹2,000)');
    console.log('- Lab Fee - Science (₹3,000)');
    console.log('- Sports Fee (₹1,500)');
    console.log('- Examination Fee (₹2,500)');
    
  } catch (error) {
    console.error('❌ Admin seeding failed:', error);
  } finally {
    mongoose.connection.close();
  }
};

const runAdminSeed = async () => {
  await connectDB();
  await seedAdminData();
};

// Run if called directly
if (require.main === module) {
  runAdminSeed();
}

module.exports = { seedAdminData };