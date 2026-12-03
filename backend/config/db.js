const mongoose = require('mongoose');
const { seedIfEmpty } = require('../seed/seeder');

const connectDB = async () => {
  if (mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  if (!global._hojayiraMongoosePromise) {
    const primaryUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/hojayira_scents';
    const isLocal = primaryUri.includes('127.0.0.1') || primaryUri.includes('localhost');
    const fallbackUri = 'mongodb://127.0.0.1:27018/hojayira_scents';

    global._hojayiraMongoosePromise = mongoose
      .connect(primaryUri, { serverSelectionTimeoutMS: 8000 })
      .catch(async (error) => {
        if (isLocal && primaryUri !== fallbackUri) {
          console.warn('Primary local MongoDB URI unavailable, trying port 27018...');
          return mongoose.connect(fallbackUri, { serverSelectionTimeoutMS: 5000 });
        }
        throw error;
      });
  }

  try {
    const conn = await global._hojayiraMongoosePromise;
    console.log(`MongoDB Connected: ${mongoose.connection.host}`);
    return conn;
  } catch (error) {
    global._hojayiraMongoosePromise = null;
    console.error(`MongoDB Connection Error: ${error.message}`);
    throw error;
  }
};

const ensureDbReady = async () => {
  await connectDB();
  if (!global._hojayiraSeeded) {
    await seedIfEmpty();
    global._hojayiraSeeded = true;
  }
};

module.exports = connectDB;
module.exports.ensureDbReady = ensureDbReady;
