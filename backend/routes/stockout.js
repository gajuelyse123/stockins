import { Router } from 'express';
import pool from '../config/db.js';

const router = Router();

const requireAuth = (req, res, next) => {
  if (!req.session.userId) return res.status(401).json({ error: 'Unauthorized' });
  next();
};

router.use(requireAuth);

router.get('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { search } = req.query;
    let sql = `SELECT so.*, u.userName, si.itemname FROM stockout so JOIN users u ON so.userId = u.userid LEFT JOIN stockin si ON so.stockInId = si.stockinId WHERE so.userId = ?`;
    const params = [userId];
    if (search) {
      sql += ` AND (si.itemname LIKE ? OR so.stockoutDate LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`);
    }
    sql += ` ORDER BY so.stockoutDate DESC`;
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT so.*, u.userName, si.itemname FROM stockout so JOIN users u ON so.userId = u.userid LEFT JOIN stockin si ON so.stockInId = si.stockinId WHERE so.stockoutId = ? AND so.userId = ?',
      [req.params.id, req.session.userId]
    );
    if (rows.length === 0) return res.status(404).json({ error: 'Record not found' });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { stockInId, stockoutDate, quantityout } = req.body;
    if (!stockInId || !stockoutDate || !quantityout) {
      return res.status(400).json({ error: 'Stock in ID, date, and quantity are required' });
    }
    const [stockinRows] = await pool.execute('SELECT * FROM stockin WHERE stockinId = ? AND userId = ?', [stockInId, userId]);
    if (stockinRows.length === 0) {
      return res.status(404).json({ error: 'Stock in record not found' });
    }
    const [totalOutRows] = await pool.execute(
      'SELECT COALESCE(SUM(quantityout), 0) AS total FROM stockout WHERE stockInId = ?',
      [stockInId]
    );
    const prevTotalOut = totalOutRows[0].total;
    const totalquantityout = prevTotalOut + parseInt(quantityout);
    const [result] = await pool.execute(
      'INSERT INTO stockout (stockInId, userId, stockoutDate, totalquantityout, quantityout) VALUES (?, ?, ?, ?, ?)',
      [stockInId, userId, stockoutDate, totalquantityout, parseInt(quantityout)]
    );
    res.status(201).json({ message: 'Stock out recorded', stockoutId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { stockoutDate, quantityout } = req.body;
    const [existing] = await pool.execute('SELECT * FROM stockout WHERE stockoutId = ? AND userId = ?', [req.params.id, userId]);
    if (existing.length === 0) return res.status(404).json({ error: 'Record not found' });
    const oldQtyOut = existing[0].quantityout;
    const newQtyOut = quantityout !== undefined ? parseInt(quantityout) : oldQtyOut;
    const diff = newQtyOut - oldQtyOut;
    const [totalRows] = await pool.execute(
      'SELECT COALESCE(SUM(quantityout), 0) AS total FROM stockout WHERE stockInId = ?',
      [existing[0].stockInId]
    );
    const totalquantityout = totalRows[0].total + diff;
    await pool.execute(
      'UPDATE stockout SET stockoutDate = ?, totalquantityout = ?, quantityout = ? WHERE stockoutId = ? AND userId = ?',
      [stockoutDate || existing[0].stockoutDate, totalquantityout, newQtyOut, req.params.id, userId]
    );
    const [updatedRows] = await pool.execute(
      'SELECT COALESCE(SUM(quantityout), 0) AS total FROM stockout WHERE stockInId = ?',
      [existing[0].stockInId]
    );
    const newTotal = updatedRows[0].total;
    await pool.execute('UPDATE stockout SET totalquantityout = ? WHERE stockInId = ?', [newTotal, existing[0].stockInId]);
    res.json({ message: 'Stock out record updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const [existing] = await pool.execute('SELECT * FROM stockout WHERE stockoutId = ? AND userId = ?', [req.params.id, userId]);
    if (existing.length === 0) return res.status(404).json({ error: 'Record not found' });
    const stockInId = existing[0].stockInId;
    await pool.execute('DELETE FROM stockout WHERE stockoutId = ? AND userId = ?', [req.params.id, userId]);
    const [remaining] = await pool.execute(
      'SELECT COALESCE(SUM(quantityout), 0) AS total FROM stockout WHERE stockInId = ?',
      [stockInId]
    );
    await pool.execute('UPDATE stockout SET totalquantityout = ? WHERE stockInId = ?', [remaining[0].total, stockInId]);
    res.json({ message: 'Stock out record deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
