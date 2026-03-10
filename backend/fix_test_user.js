/**
 * Fix Test User - Remove existing test user and create a fresh one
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
        await mongoose.connect(uri);
        console.log('✅ MongoDB Connected');
    } catch (error) {
        console.error('❌ MongoDB Connection Failed:', error.message);
        process.exit(1);
    }
};

const fixTestUser = async () => {
    try {
        // Delete existing test user
        const deleteResult = await Student.deleteOne({ email: 'test@careervista.com' });
        if (deleteResult.deletedCount > 0) {
            console.log('✅ Removed old test user');
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('test@123', salt);

        // Create fresh test user
        const testUser = new Student({
            name: 'Test User',
            email: 'test@careervista.com',
            password: hashedPassword,
            emailVerified: true,
            studentId: 'TEST001',
            department: 'Computer Science',
            year: 3,
            cgpa: 8.5,
            skills: ['JavaScript', 'React', 'Node.js'],
            phone: '9999999999',
            role: 'student'
        });

        await testUser.save();
        console.log('✅ Fresh test user created: test@careervista.com / test@123');

        // Verify it works
        const isMatch = await bcrypt.compare('test@123', testUser.password);
        console.log('✅ Password verification:', isMatch ? 'PASS ✓' : 'FAIL ✗');

    } catch (error) {
        console.error('❌ Error fixing test user:', error.message);
    }
};

const run = async () => {
    await connectDB();
    await fixTestUser();
    await mongoose.connection.close();
    console.log('\n✅ Done! You can now login with: test@careervista.com / test@123');
};

run().catch(error => {
    console.error('Fatal error:', error);
    process.exit(1);
});
