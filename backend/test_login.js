const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Student = require('./models/Student');
require('dotenv').config();

const testLogin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careervista', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        const email = 'admin@careervista.com';
        const password = 'admin123';

        const student = await Student.findOne({ email });
        if (!student) {
            console.log('User NOT found:', email);
        } else {
            console.log('User found:', student.email);
            console.log('Stored Hash:', student.password);

            const isMatch = await bcrypt.compare(password, student.password);
            console.log('Password match result:', isMatch);

            if (isMatch) console.log('LOGIN SUCCESSFUL (Backend Logic Verified)');
            else console.log('LOGIN FAILED (Password Mismatch)');
        }

        mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
        mongoose.disconnect();
    }
};

testLogin();
