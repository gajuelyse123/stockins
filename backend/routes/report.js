import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

const requireAuth = (req, res, next) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  next();
};

router.use(requireAuth);

router.get('/daily', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { date } = req.query;
    const reportDate = date || new Date().toISOString().slice(0, 10);
    const [rows] = await pool.execute(`
      SELECT
        si.itemname,
        COALESCE(received.total_qty, 0) AS total_received,
        COALESCE(issued.total_qty, 0) AS total_issued,
        (COALESCE(received.total_qty, 0) - COALESCE(issued.total_qty, 0)) AS remaining_stock
      FROM (
        SELECT DISTINCT itemname FROM stockin WHERE userId = ?
      ) si
      LEFT JOIN (
        SELECT itemname, SUM(quantityin) AS total_qty
        FROM stockin
        WHERE stockindate = ? AND userId = ?
        GROUP BY itemname
      ) received ON si.itemname = received.itemname
      LEFT JOIN (
        SELECT si2.itemname, SUM(so.quantityout) AS total_qty
        FROM stockout so
        JOIN stockin si2 ON so.stockInId = si2.stockinId
        WHERE so.stockoutDate = ? AND so.userId = ?
        GROUP BY si2.itemname
      ) issued ON si.itemname = issued.itemname
      ORDER BY si.itemname
    `, [userId, reportDate, userId, reportDate, userId]);
    res.json({ date: reportDate, items: rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/all-items-summary', async (req, res) => {
  try {
    const userId = req.session.userId;
    const [rows] = await pool.execute(`
      SELECT
        si.itemname,
        COALESCE(SUM(si.quantityin), 0) AS total_received,
        COALESCE(issued.total_issued, 0) AS total_issued,
        (COALESCE(SUM(si.quantityin), 0) - COALESCE(issued.total_issued, 0)) AS remaining_stock
      FROM stockin si
      LEFT JOIN (
        SELECT si2.itemname, SUM(so.quantityout) AS total_issued
        FROM stockout so
        JOIN stockin si2 ON so.stockInId = si2.stockinId
        WHERE so.userId = ?
        GROUP BY si2.itemname
      ) issued ON si.itemname = issued.itemname
      WHERE si.userId = ?
      GROUP BY si.itemname, issued.total_issued
      ORDER BY si.itemname
    `, [userId, userId]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
