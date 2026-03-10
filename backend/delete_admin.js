const mongoose = require('mongoose');
const Student = require('./models/Student');
require('dotenv').config();

const deleteAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/careervista', {
            useNewUrlParser: true,
            useUnifiedTopology: true,
        });
        console.log('Connected to MongoDB');

        const adminEmail = 'admin@carrervista.com';
        await Student.deleteOne({ email: adminEmail });
        console.log('Admin user deleted if existed');

        mongoose.disconnect();
    } catch (error) {
        console.error('Error deleting admin:', error);
        mongoose.disconnect();
    }
};

deleteAdmin();
