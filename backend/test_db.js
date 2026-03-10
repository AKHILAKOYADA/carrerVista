const mongoose = require('mongoose');

// Use the URI from server.js default or expected env
const uri = 'mongodb://localhost:27017/careervista';

console.log('Attempting to connect to:', uri);

mongoose.connect(uri)
  .then(() => {
    console.log('MongoDB connection successful!');
    process.exit(0);
  })
  .catch((err) => {
    console.error('MongoDB connection failed:', err.message);
    process.exit(1);
  });
