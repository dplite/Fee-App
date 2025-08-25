const mongoose = require('mongoose');
const bcryptjs = require('bcryptjs');
const { School, Student } = require('./models');
require('dotenv').config();

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('📦 MongoDB connected for seeding');
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    process.exit(1);
  }
};

const seedSchools = async () => {
  try {
    // Clear existing schools
    await School.deleteMany({});
    await Student.deleteMany({});
    
    console.log('🧹 Cleared existing data');

    // Sample schools data
    const schools = [
      {
        schoolId: 'SCH001',
        schoolName: 'Green Valley International School',
        schoolCode: 'GVIS',
        address: {
          street: '123 Education Lane',
          city: 'Mumbai',
          state: 'Maharashtra',
          zipCode: '400001',
          country: 'India'
        },
        contactInfo: {
          email: 'admin@greenvalley.edu',
          phone: '+91-22-12345678',
          website: 'https://greenvalley.edu'
        },
        establishedYear: 2005,
        logo: '',
        isActive: true,
        settings: {
          academicYear: '2024-25',
          currency: 'INR',
          timezone: 'Asia/Kolkata'
        },
        subscription: {
          plan: 'premium',
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
          isActive: true
        },
        razorpayConfig: {
          isEnabled: false,
          keyId: '',
          encryptedKeySecret: '',
          webhookSecret: ''
        }
      },
      {
        schoolId: 'SCH002',
        schoolName: 'St. Mary\'s Convent School',
        schoolCode: 'SMCS',
        address: {
          street: '456 Church Road',
          city: 'Delhi',
          state: 'Delhi',
          zipCode: '110001',
          country: 'India'
        },
        contactInfo: {
          email: 'info@stmarys.edu',
          phone: '+91-11-87654321',
          website: 'https://stmarys.edu'
        },
        establishedYear: 1985,
        logo: '',
        isActive: true,
        settings: {
          academicYear: '2024-25',
          currency: 'INR',
          timezone: 'Asia/Kolkata'
        },
        subscription: {
          plan: 'basic',
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          isActive: true
        },
        razorpayConfig: {
          isEnabled: false,
          keyId: '',
          encryptedKeySecret: '',
          webhookSecret: ''
        }
      },
      {
        schoolId: 'SCH003',
        schoolName: 'Bright Future Academy',
        schoolCode: 'BFA',
        address: {
          street: '789 Knowledge Street',
          city: 'Bangalore',
          state: 'Karnataka',
          zipCode: '560001',
          country: 'India'
        },
        contactInfo: {
          email: 'contact@brightfuture.edu',
          phone: '+91-80-11223344',
          website: 'https://brightfuture.edu'
        },
        establishedYear: 2010,
        logo: '',
        isActive: true,
        settings: {
          academicYear: '2024-25',
          currency: 'INR',
          timezone: 'Asia/Kolkata'
        },
        subscription: {
          plan: 'premium',
          startDate: new Date(),
          endDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
          isActive: true
        },
        razorpayConfig: {
          isEnabled: false,
          keyId: '',
          encryptedKeySecret: '',
          webhookSecret: ''
        }
      }
    ];

    // Insert schools
    const insertedSchools = await School.insertMany(schools);
    console.log(`✅ Created ${insertedSchools.length} schools`);

    // Create sample students for each school
    for (const school of insertedSchools) {
      const sampleStudents = [
        {
          studentId: `${school.schoolCode}STD001`,
          name: {
            firstName: 'John',
            lastName: 'Doe'
          },
          email: `john.doe@${school.schoolCode.toLowerCase()}.student.com`,
          password: 'StrongPass2024!@#', // Will be hashed by pre-save hook
          schoolId: school._id,
          rollNumber: 'R001',
          class: '10',
          section: 'A',
          academicYear: '2024-25',
          parentContact: {
            fatherName: 'Robert Doe',
            motherName: 'Jane Doe',
            phone: '9876543210'
          },
          address: {
            street: '123 Student Street',
            city: school.address.city,
            state: school.address.state,
            zipCode: school.address.zipCode
          },
          isActive: true
        },
        {
          studentId: `${school.schoolCode}STD002`,
          name: {
            firstName: 'Alice',
            lastName: 'Smith'
          },
          email: `alice.smith@${school.schoolCode.toLowerCase()}.student.com`,
          password: 'StrongPass2024!@#', // Will be hashed by pre-save hook
          schoolId: school._id,
          rollNumber: 'R002',
          class: '11',
          section: 'B',
          academicYear: '2024-25',
          parentContact: {
            fatherName: 'David Smith',
            motherName: 'Sarah Smith',
            phone: '9876543211'
          },
          address: {
            street: '456 Student Avenue',
            city: school.address.city,
            state: school.address.state,
            zipCode: school.address.zipCode
          },
          isActive: true
        }
      ];

      await Student.insertMany(sampleStudents);
      console.log(`✅ Created 2 sample students for ${school.schoolName}`);
    }

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📋 Sample login credentials:');
    console.log('School Code: GVIS, SMCS, or BFA');
    console.log('Email: john.doe@gvis.student.com (or alice.smith@gvis.student.com)');
    console.log('Password: StrongPass2024!@#');
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
  } finally {
    mongoose.connection.close();
  }
};

const runSeed = async () => {
  await connectDB();
  await seedSchools();
};

// Run if called directly
if (require.main === module) {
  runSeed();
}

module.exports = { seedSchools };