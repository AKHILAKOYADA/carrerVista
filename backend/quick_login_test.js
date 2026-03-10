/**
 * Quick Login Test & Debug
 * Run this to test login endpoint and create test users
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student');

const connectDB = async () => {
    try {
        let uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careervista';
        if (uri.includes('localhost')) {
            uri = uri.replace('localhost', '127.0.0.1');
        }
        console.log('Connecting to MongoDB...');
        await mongoose.connect(uri, {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error.message);
        process.exit(1);
    }
};

const createTestUser = async () => {
    try {
        // Check if test user exists
        const existing = await Student.findOne({ email: 'test@careervista.com' });
        if (existing) {
            console.log('✅ Test user already exists');
            return;
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('test@123', salt);

        // Create test user
        const testUser = new Student({
            name: 'Test User',
            email: 'test@careervista.com',
            password: hashedPassword,
            emailVerified: true, // IMPORTANT: Must be verified
            studentId: 'TEST001',
            department: 'Computer Science',
            year: 3,
            cgpa: 8.5,
            skills: ['JavaScript', 'React', 'Node.js'],
            phone: '9999999999',
            role: 'student'
        });

        await testUser.save();
        console.log('✅ Test user created: test@careervista.com / test@123');
    } catch (error) {
        console.error('❌ Error creating test user:', error.message);
    }
};

const testLogin = async () => {
    try {
        console.log('\n=== Testing Login Flow ===');

        const student = await Student.findOne({ email: 'test@careervista.com' });

        if (!student) {
            console.error('❌ Test user not found');
            return;
        }

        console.log('✅ Student found:', student.email);
        console.log('   Email Verified:', student.emailVerified);
        console.log('   Role:', student.role);

        // Test password comparison
        const isMatch = await bcrypt.compare('test@123', student.password);
        console.log('✅ Password verification:', isMatch ? 'PASS' : 'FAIL');

        if (isMatch && student.emailVerified) {
            console.log('\n✅ LOGIN SHOULD WORK - Use credentials: test@careervista.com / test@123');
        } else {
            console.log('\n❌ LOGIN WILL FAIL - Check email verification and password');
        }
    } catch (error) {
        console.error('❌ Error testing login:', error.message);
    }
};

const listAllUsers = async () => {
    try {
        const users = await Student.find({}, { name: 1, email: 1, emailVerified: 1, role: 1 });
        console.log('\n=== All Users in Database ===');
        if (users.length === 0) {
            console.log('❌ No users found in database');
        } else {
            users.forEach(user => {
                console.log(`• ${user.name} (${user.email}) - Verified: ${user.emailVerified} - Role: ${user.role}`);
            });
        }
    } catch (error) {
        console.error('❌ Error listing users:', error.message);
    }
};

const runTests = async () => {
    await connectDB();
    await createTestUser();
    await testLogin();
    await listAllUsers();

    console.log('\n=== Admin Backdoor ===');
    console.log('You can also login with: admin@careervista.com / admin123');

    await mongoose.connection.close();
    console.log('\n✅ Database connection closed');
};

runTests().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
