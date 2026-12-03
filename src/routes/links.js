import express, { Router } from 'express';
import { db } from '../db.js';
import { baseUrl } from '../config.js';
import { generateCode } from '../codes.js';
import { aliasTaken, notFound } from '../errors.js';
import { CODE_PATTERN, isReserved, validateAlias, validateBody, validateUrl } from '../validation.js';

export const linksRouter = Router();
const json = express.json();

const toLink = (row) => ({
  code: row.code,
  originalUrl: row.original_url,
  shortUrl: new URL(row.code, baseUrl).href,
  clicks: row.clicks,
  createdAt: row.created_at.toISOString(),
});

linksRouter.param('code', (req, res, next, code) => {
  next(CODE_PATTERN.test(code) ? undefined : notFound());
});

const insertLink = (code, url) =>
  db.oneOrNone(
    `INSERT INTO links (code, original_url) VALUES ($1, $2)
     ON CONFLICT (code) DO NOTHING RETURNING *`,
    [code, url],
  );

async function createWithRandomCode(url) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const code = generateCode();
    if (isReserved(code)) continue;
    const row = await insertLink(code, url);
    if (row) return row;
  }
  throw new Error('Could not generate a unique code');
}

linksRouter.post('/', json, async (req, res) => {
  validateBody(req.body, ['url', 'alias']);
  const url = validateUrl(req.body.url);
  let row;
  if (req.body.alias === undefined) {
    row = await createWithRandomCode(url);
  } else {
    row = await insertLink(validateAlias(req.body.alias), url);
    if (!row) throw aliasTaken();
  }
  res.status(201).location(`/api/links/${row.code}`).json(toLink(row));
});

linksRouter.get('/', async (req, res) => {
  const rows = await db.any('SELECT * FROM links ORDER BY created_at DESC, id DESC');
  res.json(rows.map(toLink));
});

linksRouter.get('/:code', async (req, res) => {
  const row = await db.oneOrNone('SELECT * FROM links WHERE code = $1', [req.params.code]);
  if (!row) throw notFound();
  res.json(toLink(row));
});

linksRouter.patch('/:code', json, async (req, res) => {
  validateBody(req.body, ['url']);
  const url = validateUrl(req.body.url);
  const row = await db.oneOrNone(
    'UPDATE links SET original_url = $1 WHERE code = $2 RETURNING *',
    [url, req.params.code],
  );
  if (!row) throw notFound();
  res.json(toLink(row));
});

linksRouter.delete('/:code', async (req, res) => {
  const result = await db.result('DELETE FROM links WHERE code = $1', [req.params.code]);
  if (result.rowCount === 0) throw notFound();
  res.status(204).end();
});
