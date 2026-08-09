import mongoose from 'mongoose';
import dns from 'dns';

// Fix local ISP / Windows SRV DNS resolution (querySrv ECONNREFUSED)
try {
  dns.setServers(['8.8.8.8', '1.1.1.1']);
} catch (e) {
  // Fallback
}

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
