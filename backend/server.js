import express from 'express';
import cors from 'cors';
import session from 'express-session';
import MySQLStore from 'express-mysql-session';
import pool from './config/db.js';
import authRoutes from './routes/auth.js';
import stockinRoutes from './routes/stockin.js';
import stockoutRoutes from './routes/stockout.js';
import reportRoutes from './routes/report.js';

const app = express();
const PORT = process.env.PORT || 5000;

const MySQLSessionStore = MySQLStore(session);

app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());

const sessionStore = new MySQLSessionStore({}, pool);

app.use(session({
  secret: process.env.SESSION_SECRET || 'sms_secret_key_2024',
  resave: false,
  saveUninitialized: false,
  store: sessionStore,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24,
    httpOnly: true,
    secure: false,
  },
}));

const initDb = async () => {
  try {
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS users (
        userid INT AUTO_INCREMENT PRIMARY KEY,
        userName VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL
      )
    `);
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS stockin (
        stockinId INT AUTO_INCREMENT PRIMARY KEY,
        userId INT NOT NULL,
        itemname VARCHAR(150) NOT NULL,
        description TEXT,
        quantityin INT NOT NULL DEFAULT 0,
        totalquantityin INT NOT NULL DEFAULT 0,
        suppliername VARCHAR(150),
        stockindate DATE NOT NULL,
        FOREIGN KEY (userId) REFERENCES users(userid)
      )
    `);
    await pool.execute(`
      CREATE TABLE IF NOT EXISTS stockout (
        stockoutId INT AUTO_INCREMENT PRIMARY KEY,
        stockInId INT,
        userId INT NOT NULL,
        stockoutDate DATE NOT NULL,
        totalquantityout INT NOT NULL DEFAULT 0,
        quantityout INT NOT NULL DEFAULT 0,
        FOREIGN KEY (stockInId) REFERENCES stockin(stockinId),
        FOREIGN KEY (userId) REFERENCES users(userid)
      )
    `);
    console.log('Database tables initialized');
  } catch (err) {
    console.error('Database initialization error:', err);
  }
};

app.use('/api/auth', authRoutes);
app.use('/api/stockin', stockinRoutes);
app.use('/api/stockout', stockoutRoutes);
app.use('/api/report', reportRoutes);

app.listen(PORT, async () => {
  await initDb();
  console.log(`Server running on port ${PORT}`);
});
