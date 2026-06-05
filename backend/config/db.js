import mysql from 'mysql2/promise';

// === DATABASE CONFIGURATION ===
// Set these via environment variables OR edit the defaults below:
//   $env:DB_PASSWORD="yourpassword" (PowerShell)
//   export DB_PASSWORD="yourpassword" (Linux/Mac)
const DB_CONFIG = {
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root123', // <-- SET YOUR MYSQL PASSWORD HERE
  database: process.env.DB_NAME || 'SMS',
  waitForConnections: true,
  connectionLimit: 10,
};

const pool = mysql.createPool(DB_CONFIG);

export default pool;
