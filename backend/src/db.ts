import mongoose from 'mongoose';

export const connectDB = async () => {
  try {
    const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/edsphere';
    await mongoose.connect(uri);
    console.log(`Connected to MongoDB: ${uri.split('@').pop()}`);
  } catch (error) {
    console.error('Error connecting to MongoDB', error);
    process.exit(1);
  }
};
