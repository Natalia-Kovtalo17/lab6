import 'dotenv/config';
import { readFileSync } from 'node:fs';
import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { parse } from 'yaml';
import { port } from './config.js';
import { db } from './db.js';
import { errorHandler } from './errors.js';
import { linksRouter } from './routes/links.js';
import { redirectRouter } from './routes/redirect.js';

const spec = parse(readFileSync(new URL('../openapi.yaml', import.meta.url), 'utf8'));
const app = express();

app.use('/docs', swaggerUi.serve, swaggerUi.setup(spec));

app.get('/health', async (req, res) => {
  try {
    await db.one('SELECT 1 AS ok');
    res.status(200).json({ status: 'ok', database: 'up' });
  } catch (error) {
    console.error('Health check failed:', error.message);
    res.status(503).json({ status: 'error', database: 'down' });
  }
});

app.use('/api/links', linksRouter);
app.use(redirectRouter);
app.use(errorHandler);

app.listen(port, (error) => {
  if (error) throw error;
  console.log(`Server is listening on port ${port}`);
});
