import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import pool from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Setup Multer for icon uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'tech_stacks');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `techstack-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype === 'image/svg+xml') {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'), false);
    }
  },
});

// GET /api/tech_stacks
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT * FROM tech_stacks ORDER BY created_at ASC');
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

// POST /api/tech_stacks (Admin only)
router.post('/', authenticateToken, requireAdmin, upload.single('icon'), async (req, res, next) => {
  try {
    const { name } = req.body;
    
    if (!name) {
      return res.status(400).json({ error: 'Name is required' });
    }

    if (!req.file) {
      return res.status(400).json({ error: 'Icon file is required' });
    }

    const icon_url = `/uploads/tech_stacks/${req.file.filename}`;

    const [result] = await pool.query(
      'INSERT INTO tech_stacks (name, icon_url) VALUES (?, ?)',
      [name, icon_url]
    );

    res.status(201).json({
      id: result.insertId,
      name,
      icon_url,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/tech_stacks/:id (Admin only)
router.delete('/:id', authenticateToken, requireAdmin, async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT icon_url FROM tech_stacks WHERE id = ?', [req.params.id]);
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Tech stack not found' });
    }

    const techStack = rows[0];

    // Delete record from DB
    await pool.query('DELETE FROM tech_stacks WHERE id = ?', [req.params.id]);

    // Delete image file
    if (techStack.icon_url) {
      const filename = path.basename(techStack.icon_url);
      const filePath = path.join(__dirname, '..', 'uploads', 'tech_stacks', filename);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.json({ message: 'Tech stack deleted successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
