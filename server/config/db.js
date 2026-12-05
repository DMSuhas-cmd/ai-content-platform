const mongoose = require('mongoose');

/**
 * Connect to MongoDB (Local or Atlas) using Mongoose
 */
const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI;

  if (!mongoUri || mongoUri.trim() === '') {
    console.warn('\n⚠️  [DATABASE WARNING] MONGO_URI is not set in server/.env.');
    console.warn('👉 Please configure your MongoDB connection string in server/.env');
    console.warn('   Local example: MONGO_URI=mongodb://127.0.0.1:27017/ai_content_platform\n');
    return;
  }

  const isLocalUri =
    mongoUri.includes('127.0.0.1') || mongoUri.includes('localhost');

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 5000, // Timeout after 5s instead of hanging indefinitely
      ...(isLocalUri ? { family: 4 } : {}),
    });

    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    if (isLocalUri) {
      console.error('👉 Tip: Make sure your local MongoDB server (mongod) is running on port 27017.');
    } else {
      console.error('👉 Tip: Check your network connection, IP whitelist in Atlas (allow 0.0.0.0/0), and database username/password.');
    }

    // Retry every 5 seconds in case MongoDB starts after the API server
    setTimeout(connectDB, 5000);
  }
};

module.exports = connectDB;
