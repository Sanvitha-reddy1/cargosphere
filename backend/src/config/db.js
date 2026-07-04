import mongoose from 'mongoose';

global.useMockDb = false;

const connectDB = async () => {
  try {
    const connStr = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/cargosphere';
    console.log(`Connecting to MongoDB at: ${connStr}...`);
    
    // Set connection timeout to 3 seconds for quick fallback
    const conn = await mongoose.connect(connStr, {
      serverSelectionTimeoutMS: 3000
    });
    
    console.log(`MongoDB Connected: ${conn.connection.host}`);
    global.useMockDb = false;
  } catch (error) {
    console.warn('========================================================');
    console.warn('WARNING: Failed to connect to MongoDB.');
    console.warn('CargoSphere backend will run with IN-MEMORY MOCK DATABASE.');
    console.warn(`Error detail: ${error.message}`);
    console.warn('========================================================');
    
    global.useMockDb = true;
  }
};

export default connectDB;
