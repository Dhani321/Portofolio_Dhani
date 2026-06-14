import { Router } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import pool from '../db.js';
import { authenticateToken, requireAdmin } from '../middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

// Configure multer for profile image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'profiles');
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `profile-${Date.now()}-${Math.random().toString(36).substring(2)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  },
});

// GET /api/comments — Public: list all non-pinned comments
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM portfolio_comments WHERE is_pinned = 0 ORDER BY created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Fetch comments error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/comments/all — Admin: list ALL comments (pinned + unpinned)
router.get('/all', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM portfolio_comments ORDER BY is_pinned DESC, created_at DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Fetch all comments error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/comments/pinned — Public: get pinned comment
router.get('/pinned', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM portfolio_comments WHERE is_pinned = 1 LIMIT 1'
    );
    res.json(rows.length > 0 ? rows[0] : null);
  } catch (err) {
    console.error('Fetch pinned comment error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/comments — Public: add a comment (with optional profile image)
router.post('/', upload.single('profile_image'), async (req, res) => {
  try {
    const { content, user_name } = req.body;

    if (!content || !user_name) {
      return res.status(400).json({ error: 'Content and user_name are required' });
    }

    const id = randomUUID();
    const profile_image = req.file ? `/uploads/profiles/${req.file.filename}` : null;

    await pool.query(
      'INSERT INTO portfolio_comments (id, content, user_name, profile_image, is_pinned) VALUES (?, ?, ?, ?, 0)',
      [id, content, user_name, profile_image]
    );

    res.status(201).json({ id, message: 'Comment posted' });
  } catch (err) {
    console.error('Add comment error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PATCH /api/comments/:id/pin — Admin: toggle pin/unpin
router.patch('/:id/pin', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { is_pinned } = req.body;

    await pool.query(
      'UPDATE portfolio_comments SET is_pinned = ? WHERE id = ?',
      [is_pinned ? 1 : 0, id]
    );

    res.json({ message: is_pinned ? 'Comment pinned' : 'Comment unpinned' });
  } catch (err) {
    console.error('Pin comment error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/comments/:id — Admin: delete comment
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM portfolio_comments WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Comment not found' });
    }

    res.json({ message: 'Comment deleted' });
  } catch (err) {
    console.error('Delete comment error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
