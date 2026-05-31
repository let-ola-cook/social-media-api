const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

const connectDB = async () => {
  try {
    let mongoUri = process.env.MONGO_URI;

    // SAFE GUARD: If MONGO_URI is missing, or contains localhost/127.0.0.1, use Memory Server!
    if (
      process.env.NODE_ENV === 'test' || 
      !mongoUri || 
      mongoUri.includes('127.0.0.1') || 
      mongoUri.includes('localhost')
    ) {
      console.log('🤖 Local MongoDB service is offline/unconfigured.');
      console.log('🚀 Spinning up an automatic local In-Memory MongoDB engine...');
      
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
    }

    await mongoose.connect(mongoUri);
    console.log('✅ MongoDB Connected Successfully locally!');
  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
    process.exit(1);
  }
};

module.exports = connectDB;