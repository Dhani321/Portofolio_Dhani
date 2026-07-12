import { Router } from 'express';
import pool from '../db.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// GET /api/views - Get current view count (protected for Admin)
router.get('/', authenticateToken, async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT views_count FROM visitor_stats WHERE id = 1');
    if (rows.length === 0) {
      return res.json({ views_count: 0 });
    }
    res.json({ views_count: rows[0].views_count });
  } catch (err) {
    console.error('Error fetching views:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/views - Increment views count (public)
router.post('/', async (req, res) => {
  try {
    await pool.query('UPDATE visitor_stats SET views_count = views_count + 1 WHERE id = 1');
    res.json({ success: true });
  } catch (err) {
    console.error('Error incrementing views:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

export default router;
