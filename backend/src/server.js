import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import seedDB from './utils/seeder.js';
import authRoutes from './routes/authRoutes.js';
import truckRoutes from './routes/truckRoutes.js';
import productRoutes from './routes/productRoutes.js';
import shipmentRoutes from './routes/shipmentRoutes.js';
import loadingSessionRoutes from './routes/loadingSessionRoutes.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors({
  origin: '*', // Allow all origins for local development testing
  credentials: true
}));
app.use(express.json());

// Database connection & seeding
const startServer = async () => {
  // Attempt to connect to MongoDB
  await connectDB();

  // Run seeder (handles both MongoDB & Mock fallback)
  await seedDB();

  // Routes
  app.use('/api/auth', authRoutes);
  app.use('/api/trucks', truckRoutes);
  app.use('/api/products', productRoutes);
  app.use('/api/shipments', shipmentRoutes);
  app.use('/api/loading-sessions', loadingSessionRoutes);

  // Health/Status check endpoint
  app.get('/', (req, res) => {
    res.json({
      status: 'CargoSphere backend active',
      database: global.useMockDb ? 'Mock In-Memory DB' : 'MongoDB Connected'
    });
  });

  // Global Error Handler
  app.use((err, req, res, next) => {
    console.error('Express Error:', err.message);
    res.status(err.status || 500).json({
      success: false,
      message: err.message || 'Internal Server Error'
    });
  });

  // Listen
  app.listen(PORT, () => {
    console.log(`CargoSphere Server running on port ${PORT}...`);
    if (global.useMockDb) {
      console.log('--- RUNNING IN OFFLINE MOCK MODE ---');
    }
  });
};

startServer();
