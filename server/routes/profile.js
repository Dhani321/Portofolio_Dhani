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

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, '..', 'uploads', 'profiles');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${file.fieldname}-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit for PDFs
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only images and PDF files are allowed'), false);
    }
  },
});

// GET /api/profile
router.get('/', async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT full_name, bio, avatar_url, github_url, linkedin_url, instagram_url, youtube_url, tiktok_url, cv_url, contact_email FROM profiles WHERE role = "admin" LIMIT 1');
    if (rows.length === 0) {
      return res.json({});
    }
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

// PUT /api/profile
router.put('/', authenticateToken, requireAdmin, upload.fields([{ name: 'avatar', maxCount: 1 }, { name: 'cv', maxCount: 1 }]), async (req, res, next) => {
  console.log("PUT /api/profile called with body:", req.body);
  console.log("Files:", req.files);
  const { full_name, bio, github_url, linkedin_url, instagram_url, youtube_url, tiktok_url, contact_email } = req.body;
  
  try {
    let updateQuery = 'UPDATE profiles SET full_name = ?, bio = ?, github_url = ?, linkedin_url = ?, instagram_url = ?, youtube_url = ?, tiktok_url = ?, contact_email = ?';
    let queryParams = [full_name, bio, github_url, linkedin_url, instagram_url, youtube_url, tiktok_url, contact_email];

    if (req.files && req.files['avatar']) {
      const avatar_url = `/uploads/profiles/${req.files['avatar'][0].filename}`;
      updateQuery += ', avatar_url = ?';
      queryParams.push(avatar_url);
    }

    if (req.files && req.files['cv']) {
      const cv_url = `/uploads/profiles/${req.files['cv'][0].filename}`;
      updateQuery += ', cv_url = ?';
      queryParams.push(cv_url);
    }

    updateQuery += ' WHERE role = "admin"';

    const [result] = await pool.query(updateQuery, queryParams);
    
    if (result.affectedRows === 0) {
       // Insert as fallback
       let insertQuery = 'INSERT INTO profiles (email, password, role, full_name, bio, github_url, linkedin_url, instagram_url, youtube_url, tiktok_url, contact_email';
       let insertParams = ['admin@portfolio.com', 'hashed_pass', 'admin', full_name, bio, github_url, linkedin_url, instagram_url, youtube_url, tiktok_url, contact_email];
       
       let placeholders = '?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?';

       if (req.files && req.files['avatar']) {
           insertQuery += ', avatar_url';
           insertParams.push(`/uploads/profiles/${req.files['avatar'][0].filename}`);
           placeholders += ', ?';
       }

       if (req.files && req.files['cv']) {
           insertQuery += ', cv_url';
           insertParams.push(`/uploads/profiles/${req.files['cv'][0].filename}`);
           placeholders += ', ?';
       }

       insertQuery += `) VALUES (${placeholders})`;
       await pool.query(insertQuery, insertParams);
    }

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
});

export default router;
