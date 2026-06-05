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
    let sql = `SELECT s.*, u.userName FROM stockin s JOIN users u ON s.userId = u.userid WHERE s.userId = ?`;
    const params = [userId];
    if (search) {
      sql += ` AND (s.itemname LIKE ? OR s.suppliername LIKE ? OR s.description LIKE ?)`;
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    sql += ` ORDER BY s.stockindate DESC`;
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const [rows] = await pool.execute(
      'SELECT s.*, u.userName FROM stockin s JOIN users u ON s.userId = u.userid WHERE s.stockinId = ? AND s.userId = ?',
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
    const { itemname, description, quantityin, suppliername, stockindate } = req.body;
    if (!itemname || !quantityin || !stockindate) {
      return res.status(400).json({ error: 'Item name, quantity, and date are required' });
    }
    const [existing] = await pool.execute(
      'SELECT COALESCE(SUM(quantityin), 0) AS total FROM stockin WHERE itemname = ? AND userId = ?',
      [itemname, userId]
    );
    const prevTotal = existing[0].total;
    const totalquantityin = prevTotal + parseInt(quantityin);
    const [result] = await pool.execute(
      'INSERT INTO stockin (userId, itemname, description, quantityin, totalquantityin, suppliername, stockindate) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [userId, itemname, description || '', parseInt(quantityin), totalquantityin, suppliername || '', stockindate]
    );
    res.status(201).json({ message: 'Stock in recorded', stockinId: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const { itemname, description, quantityin, suppliername, stockindate } = req.body;
    const [existing] = await pool.execute('SELECT * FROM stockin WHERE stockinId = ? AND userId = ?', [req.params.id, userId]);
    if (existing.length === 0) return res.status(404).json({ error: 'Record not found' });
    const oldQuantity = existing[0].quantityin;
    const newQuantity = quantityin !== undefined ? parseInt(quantityin) : oldQuantity;
    const diff = newQuantity - oldQuantity;
    const itemName = itemname || existing[0].itemname;
    const [totalRows] = await pool.execute(
      'SELECT COALESCE(SUM(quantityin), 0) AS total FROM stockin WHERE itemname = ? AND userId = ?',
      [itemName, userId]
    );
    const totalquantityin = totalRows[0].total + diff;
    await pool.execute(
      'UPDATE stockin SET itemname = ?, description = ?, quantityin = ?, totalquantityin = ?, suppliername = ?, stockindate = ? WHERE stockinId = ? AND userId = ?',
      [
        itemName,
        description !== undefined ? description : existing[0].description,
        newQuantity,
        totalquantityin,
        suppliername !== undefined ? suppliername : existing[0].suppliername,
        stockindate || existing[0].stockindate,
        req.params.id,
        userId,
      ]
    );
    const [updatedRows] = await pool.execute(
      'SELECT COALESCE(SUM(quantityin), 0) AS total FROM stockin WHERE itemname = ? AND userId = ?',
      [itemName, userId]
    );
    const newTotal = updatedRows[0].total;
    await pool.execute('UPDATE stockin SET totalquantityin = ? WHERE itemname = ? AND userId = ?', [newTotal, itemName, userId]);
    res.json({ message: 'Stock in record updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const userId = req.session.userId;
    const [existing] = await pool.execute('SELECT * FROM stockin WHERE stockinId = ? AND userId = ?', [req.params.id, userId]);
    if (existing.length === 0) return res.status(404).json({ error: 'Record not found' });
    const itemname = existing[0].itemname;
    await pool.execute('DELETE FROM stockout WHERE stockInId = ?', [req.params.id]);
    await pool.execute('DELETE FROM stockin WHERE stockinId = ? AND userId = ?', [req.params.id, userId]);
    const [remaining] = await pool.execute(
      'SELECT COALESCE(SUM(quantityin), 0) AS total FROM stockin WHERE itemname = ? AND userId = ?',
      [itemname, userId]
    );
    await pool.execute('UPDATE stockin SET totalquantityin = ? WHERE itemname = ? AND userId = ?', [remaining[0].total, itemname, userId]);
    res.json({ message: 'Stock in record deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
