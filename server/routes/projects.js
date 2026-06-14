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

// Configure multer for project image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'projects');
    fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2)}${path.extname(file.originalname)}`;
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

// GET /api/projects — Public: list all projects
router.get('/', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT * FROM projects ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    console.error('Fetch projects error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/projects — Admin: create project
router.post('/', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { Title, Description, Link, Github, TechStack, Features } = req.body;
    const Img = req.file ? `/uploads/projects/${req.file.filename}` : '';

    // Parse TechStack and Features (sent as JSON strings or comma-separated)
    let techStackArr = [];
    let featuresArr = [];

    try {
      techStackArr = TechStack ? JSON.parse(TechStack) : [];
    } catch {
      techStackArr = TechStack ? TechStack.split(',').map(s => s.trim()).filter(Boolean) : [];
    }

    try {
      featuresArr = Features ? JSON.parse(Features) : [];
    } catch {
      featuresArr = Features ? Features.split(',').map(s => s.trim()).filter(Boolean) : [];
    }

    const [result] = await pool.query(
      'INSERT INTO projects (Title, Description, Img, Link, Github, TechStack, Features) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [Title, Description, Img, Link, Github, JSON.stringify(techStackArr), JSON.stringify(featuresArr)]
    );

    res.status(201).json({ id: result.insertId, message: 'Project created' });
  } catch (err) {
    console.error('Create project error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /api/projects/:id — Admin: update project
router.put('/:id', authenticateToken, requireAdmin, upload.single('image'), async (req, res) => {
  try {
    const { id } = req.params;
    const { Title, Description, Link, Github, TechStack, Features } = req.body;

    // Get current project to keep existing image if no new one uploaded
    const [existing] = await pool.query('SELECT Img FROM projects WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    const Img = req.file ? `/uploads/projects/${req.file.filename}` : existing[0].Img;

    let techStackArr = [];
    let featuresArr = [];

    try {
      techStackArr = TechStack ? JSON.parse(TechStack) : [];
    } catch {
      techStackArr = TechStack ? TechStack.split(',').map(s => s.trim()).filter(Boolean) : [];
    }

    try {
      featuresArr = Features ? JSON.parse(Features) : [];
    } catch {
      featuresArr = Features ? Features.split(',').map(s => s.trim()).filter(Boolean) : [];
    }

    await pool.query(
      'UPDATE projects SET Title=?, Description=?, Img=?, Link=?, Github=?, TechStack=?, Features=? WHERE id=?',
      [Title, Description, Img, Link, Github, JSON.stringify(techStackArr), JSON.stringify(featuresArr), id]
    );

    res.json({ message: 'Project updated' });
  } catch (err) {
    console.error('Update project error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /api/projects/:id — Admin: delete project
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const [result] = await pool.query('DELETE FROM projects WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({ message: 'Project deleted' });
  } catch (err) {
    console.error('Delete project error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
