const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student');
require('dotenv').config();

const createTestUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careervista', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ Connected to MongoDB');

        // Test users to create
        const testUsers = [
            {
                name: 'Admin User',
                email: 'admin@careervista.com',
                password: 'admin123',
                studentId: 'ADMIN_001',
                department: 'Administration',
                year: 4,
                cgpa: 10.0,
                role: 'admin',
                emailVerified: true
            },
            {
                name: 'Akhila Koyada',
                email: 'akhilakoyada12@gmail.com',
                password: 'password123',
                studentId: 'STU_001',
                department: 'CSE',
                year: 4,
                cgpa: 8.5,
                role: 'student',
                emailVerified: true,
                phone: '9876543210',
                skills: ['JavaScript', 'React', 'Node.js']
            },
            {
                name: 'Test Student',
                email: 'test@careervista.com',
                password: 'test123',
                studentId: 'STU_002',
                department: 'IT',
                year: 3,
                cgpa: 7.8,
                role: 'student',
                emailVerified: true,
                phone: '9123456789',
                skills: ['Python', 'Java', 'SQL']
            }
        ];

        // Create each user
        for (const userData of testUsers) {
            try {
                // Check if user already exists
                let existingUser = await Student.findOne({
                    $or: [{ email: userData.email }, { studentId: userData.studentId }]
                });

                if (existingUser) {
                    console.log(`⚠️  User ${userData.email} already exists. Updating...`);
                    const salt = await bcrypt.genSalt(10);
                    existingUser.password = await bcrypt.hash(userData.password, salt);
                    existingUser.emailVerified = true;
                    await existingUser.save();
                    console.log(`✅ Updated ${userData.email}`);
                } else {
                    // Hash password
                    const salt = await bcrypt.genSalt(10);
                    const hashedPassword = await bcrypt.hash(userData.password, salt);

                    // Create new student
                    const newStudent = new Student({
                        ...userData,
                        password: hashedPassword
                    });

                    await newStudent.save();
                    console.log(`✅ Created user: ${userData.email}`);
                    console.log(`   Password: ${userData.password}`);
                }
            } catch (error) {
                console.error(`❌ Error creating user ${userData.email}:`, error.message);
            }
        }

        // Verify all users were created
        const allUsers = await Student.find({}).select('email role emailVerified');
        console.log('\n📋 Current users in database:');
        allUsers.forEach(user => {
            console.log(`   - ${user.email} (Role: ${user.role}, Verified: ${user.emailVerified})`);
        });

        console.log('\n✅ Setup complete! You can now login with:');
        console.log('   Email: admin@careervista.com');
        console.log('   Password: admin123');
        console.log('\n   OR:\n');
        console.log('   Email: akhilakoyada12@gmail.com');
        console.log('   Password: password123');

        await mongoose.disconnect();
    } catch (error) {
        console.error('❌ Error:', error.message);
        await mongoose.disconnect();
    }
};

createTestUsers();
