import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

import authRoutes from './routes/auth.js';
import projectRoutes from './routes/projects.js';
import certificateRoutes from './routes/certificates.js';
import commentRoutes from './routes/comments.js';
import profileRoutes from './routes/profile.js';
import techStackRoutes from './routes/tech_stacks.js';
import viewRoutes from './routes/views.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'],
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/certificates', certificateRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/tech_stacks', techStackRoutes);
app.use('/api/views', viewRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);

  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: 'File too large' });
  }

  if (err.message === 'Only image files are allowed') {
    return res.status(400).json({ error: err.message });
  }

  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server running at http://localhost:${PORT}`);
  console.log(`📁 Uploads served from /uploads`);
  console.log(`\n📌 API Endpoints:`);
  console.log(`   POST   /api/auth/login`);
  console.log(`   GET    /api/auth/me`);
  console.log(`   GET    /api/projects`);
  console.log(`   POST   /api/projects`);
  console.log(`   PUT    /api/projects/:id`);
  console.log(`   DELETE /api/projects/:id`);
  console.log(`   GET    /api/certificates`);
  console.log(`   POST   /api/certificates`);
  console.log(`   DELETE /api/certificates/:id`);
  console.log(`   GET    /api/comments`);
  console.log(`   GET    /api/comments/all`);
  console.log(`   GET    /api/comments/pinned`);
  console.log(`   POST   /api/comments`);
  console.log(`   PATCH  /api/comments/:id/pin`);
  console.log(`   DELETE /api/comments/:id`);
});
