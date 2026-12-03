import { Router } from 'express';
import { db } from '../db.js';
import { notFound } from '../errors.js';
import { CODE_PATTERN } from '../validation.js';

export const redirectRouter = Router();

redirectRouter.get('/:code', async (req, res) => {
  if (req.method !== 'GET' || !CODE_PATTERN.test(req.params.code)) throw notFound();
  const row = await db.oneOrNone(
    'UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING original_url',
    [req.params.code],
  );
  if (!row) throw notFound();
  res.set('Cache-Control', 'no-store');
  res.redirect(302, row.original_url);
});
