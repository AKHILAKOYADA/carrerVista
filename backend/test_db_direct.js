const mongoose = require('mongoose');

const testDB = async () => {
    const uri = 'mongodb://127.0.0.1:27017/careervista';
    console.log('Connecting to:', uri);
    try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
        console.log('Simply Connected!');
        await mongoose.disconnect();
    } catch (error) {
        console.error('Connection Failed:', error.message);
    }
};

testDB();
