import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.js';
import workspaceRoutes from './routes/workspaces.js';
import slideRoutes from './routes/slides.js';
import settingsRoutes from './routes/settings.js';

import { connectDB } from './db.js';

import mongoose from 'mongoose';

dotenv.config();
connectDB();

const app = express();
app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/workspaces', workspaceRoutes);
app.use('/api/slides', slideRoutes);
app.use('/api/settings', settingsRoutes);

const PORT = process.env.PORT || 4000;

app.get('/', (req, res) => {
  res.send('EdSphere Backend API is running successfully! 🚀');
});

app.get('/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = dbState === 1 ? 'connected' : dbState === 2 ? 'connecting' : 'disconnected';
  res.json({ status: 'ok', service: 'edsphere-backend', database: dbStatus });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});