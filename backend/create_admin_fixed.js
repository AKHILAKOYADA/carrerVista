const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student');
require('dotenv').config();

const createAdminFixed = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careervista', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        // Create both spellings to be safe
        const admins = [
            { email: 'admin@careervista.com', name: 'Admin (Correct Spelling)' },
            { email: 'admin@carrervista.com', name: 'Admin (Typo Spelling)' }
        ];

        for (const adminData of admins) {
            let admin = await Student.findOne({ email: adminData.email });
            if (admin) {
                console.log(`Admin ${adminData.email} already exists. Updating password...`);
                const salt = await bcrypt.genSalt(10);
                admin.password = await bcrypt.hash('admin123', salt);
                await admin.save();
                console.log(`Password reset to 'admin123' for ${adminData.email}`);
            } else {
                const salt = await bcrypt.genSalt(10);
                const hashedPassword = await bcrypt.hash('admin123', salt);

                admin = new Student({
                    name: adminData.name,
                    email: adminData.email,
                    password: hashedPassword,
                    studentId: 'ADMIN_' + Math.floor(Math.random() * 1000),
                    department: 'Administration',
                    year: 4,
                    cgpa: 10.0,
                    role: 'admin',
                });

                await admin.save();
                console.log(`Created admin: ${adminData.email}`);
            }
        }

        mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
        mongoose.disconnect();
    }
};

createAdminFixed();
