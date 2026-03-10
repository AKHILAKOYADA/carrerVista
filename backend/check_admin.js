const mongoose = require('mongoose');
const Student = require('./models/Student');
require('dotenv').config();

const checkAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careervista', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        const admin = await Student.findOne({ email: 'admin@carrervista.com' });
        if (admin) {
            console.log('FOUND ADMIN:');
            console.log('ID:', admin._id);
            console.log('Email:', admin.email);
            console.log('Password Hash:', admin.password);
            console.log('Role:', admin.role);
        } else {
            console.log('ADMIN USER NOT FOUND IN DB');
        }

        mongoose.disconnect();
    } catch (error) {
        console.error('Error:', error);
        mongoose.disconnect();
    }
};

checkAdmin();
