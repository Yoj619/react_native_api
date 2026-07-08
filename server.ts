import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import crypto from 'crypto';

const app = express();
const PORT = 3000;
const myIP = '192.168.50.76';

app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: 'localhost',
  user: 'root',
  password: '',
  database: 'sample_db',
  waitForConnections: true,
  connectionLimit: 10,
});

function md5Hash(text: string): string {
  return crypto.createHash('md5').update(text).digest('hex');
}

app.get('/api/test', (req, res) => {
  res.json({
    status: 'Buhay ang Node.js backend ko!',
    oras: new Date().toString(),
  });
});

app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    const [rows] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
    const users = rows as any[];

    if (users.length === 0) {
      return res.status(400).json({ success: false, message: 'Wrong email or password.' });
    }

    const user = users[0];
    const hashedPassword = md5Hash(password);

    if (hashedPassword !== user.password) {
      return res.status(400).json({ success: false, message: 'Wrong email or password.' });
    }

    res.json({
      success: true,
      user: { id: user.id, name: user.name, email: user.email },
    });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post('/api/register', async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const hashedPassword = md5Hash(password);
    await pool.query('INSERT INTO users (name, email, password) VALUES (?, ?, ?)', [
      name,
      email,
      hashedPassword,
    ]);

    res.status(201).json({ success: true });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM users');
    res.json({ success: true, users: rows });
  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`API server running at http://${myIP}:${PORT}`);
});
