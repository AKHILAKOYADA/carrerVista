const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student'); // Admin is stored in Student collection with role 'admin'
require('dotenv').config();

const createAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careervista', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        const adminEmail = 'admin@carrervista.com';
        const adminPassword = 'admin123'; // Default password

        // Check if admin already exists
        let admin = await Student.findOne({ email: adminEmail });

        if (admin) {
            console.log('Admin user already exists');
        } else {
            // Create new admin user
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash(adminPassword, salt);

            admin = new Student({
                name: 'Admin User',
                email: adminEmail,
                password: hashedPassword,
                studentId: 'ADMIN001',
                department: 'Administration',
                year: 4,
                cgpa: 10.0, // Dummy data for required fields
                role: 'admin',
            });

            await admin.save();
            console.log('Admin user created successfully');
            console.log(`Email: ${adminEmail}`);
            console.log(`Password: ${adminPassword}`);
        }

        mongoose.disconnect();
    } catch (error) {
        console.error('Error creating admin:', error);
        mongoose.disconnect();
    }
};

createAdmin();
