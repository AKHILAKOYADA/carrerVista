const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student'); // Admin is stored in Student collection with role 'admin'
require('dotenv').config();

const finalFix = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careervista', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        // 1. Delete ALL admins to start fresh
        await Student.deleteMany({ role: 'admin' });
        console.log('Deleted all old admin records.');

        // 2. Create ONE simplified admin user
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123', salt);

        const admin = new Student({
            name: 'Admin User',
            email: 'admin@careervista.com',
            password: hashedPassword,
            role: 'admin',
            studentId: 'ADMIN_MASTER',
            department: 'Admin',
            year: 4,
            cgpa: 10
        });

        await admin.save();
        console.log('VICTORY: Created fresh Admin User');
        console.log('Email: admin@careervista.com');
        console.log('Password: admin123');

        // 3. Verify it immediately
        const check = await Student.findOne({ email: 'admin@careervista.com' });
        if (check) {
            const isMatch = await bcrypt.compare('admin123', check.password);
            console.log('VERIFICATION: Password works? ' + isMatch);
        }

        mongoose.disconnect();
    } catch (error) {
        console.error('Error creating admin:', error);
        mongoose.disconnect();
    }
};

finalFix();
