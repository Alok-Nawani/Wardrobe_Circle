import mongoose from 'mongoose';
import logger from '../utils/logger.js';

const MAX_RETRIES = 5;
let retries = 0;

const connectDB = async () => {
  while (retries < MAX_RETRIES) {
    try {
      const conn = await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 5000,
      });
      logger.info(`✅ MongoDB connected: ${conn.connection.host}`);

      mongoose.connection.on('disconnected', () => {
        logger.warn('MongoDB disconnected — attempting reconnect...');
        setTimeout(connectDB, 5000);
      });

      return;
    } catch (err) {
      retries += 1;
      logger.error(`MongoDB connection failed (attempt ${retries}/${MAX_RETRIES}): ${err.message}`);
      if (retries >= MAX_RETRIES) {
        logger.error('Max retries reached. Exiting process.');
        process.exit(1);
      }
      await new Promise((r) => setTimeout(r, 5000));
    }
  }
};

export default connectDB;
