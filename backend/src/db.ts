import mongoose from 'mongoose';

export const connectDB = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI;

  if (!uri) {
    console.warn('⚠️ Warning: Neither MONGO_URI nor MONGODB_URI is set in environment variables.');
    return;
  }

  try {
    await mongoose.connect(uri);
    console.log(`✅ Connected to MongoDB: ${uri.split('@').pop()}`);
  } catch (error) {
    console.error('❌ Error connecting to MongoDB:', error);
  }
};
