import 'dotenv/config';
import express from 'express';
import { db } from './db.js';

const app = express();
const port = Number(process.env.PORT) || 8080;

app.get('/health', async (req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.status(200).json({ status: 'ok', database: 'up' });
  } catch (error) {
    console.error('Health check failed:', error.message);
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Server is listening on port ${port}`);
});
