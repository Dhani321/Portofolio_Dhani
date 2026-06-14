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

// Configure multer for certificate image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'certificates');
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `cert-${Date.now()}-${Math.random().toString(36).substring(2)}${path.extname(file.originalname)}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp|svg/;
    const ext = allowed.test(path.extname(file.originalname).toLowerCase());
    const mime = allowed.test(file.mimetype);
    if (ext && mime) return cb(null, true);
    cb(new Error('Only image files are allowed'));
  },
});

// GET /api/certificates — Public: list all certificates
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM certificates ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Fetch certificates error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/certificates — Admin: upload certificate
router.post('/', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Image file is required' });
    }

    const Img = `/uploads/certificates/${req.file.filename}`;

    const [result] = await pool.query(
      'INSERT INTO certificates (Img) VALUES (?)',
      [Img]
    );

    res.status(201).json({ id: result.insertId, Img, message: 'Certificate uploaded' });
  } catch (err) {
    console.error('Upload certificate error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/certificates/:id — Admin: delete certificate
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM certificates WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Certificate not found' });
    }

    res.json({ message: 'Certificate deleted' });
  } catch (err) {
    console.error('Delete certificate error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
