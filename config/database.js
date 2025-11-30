const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = async () => {
  try {
    // Use fallback URI if not provided
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/insurance_db';
    
    const options = {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of 30s
      bufferCommands: false,
      bufferMaxEntries: 0
    };

    await mongoose.connect(mongoURI, options);
    console.log('MongoDB connected successfully');
    
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  }
};

module.exports = connectDB;