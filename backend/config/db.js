const mongoose = require('mongoose');

const connectDB = async (uriOverride) => {
  const mongoUri = uriOverride || process.env.MONGO_URI;

  if (!mongoUri) {
    throw new Error(
      'MONGO_URI is not defined. Please set MONGO_URI in your .env file (see .env.example).'
    );
  }

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000,
    });
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    return conn;
  } catch (error) {
    console.error(`MongoDB Connection Error: ${error.message}`);
    console.error(
      'Please ensure MongoDB is running locally or provide a valid MongoDB Atlas URI in .env.'
    );
    throw error;
  }
};

module.exports = connectDB;
