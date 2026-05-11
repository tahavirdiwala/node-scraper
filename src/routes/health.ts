import { Router } from 'express';
import { getBrowser } from '../scraper/browser';

export const healthRouter: Router = Router();

healthRouter.get('/healthz', (_req, res) => res.json({ ok: true }));

healthRouter.get('/readyz', async (_req, res) => {
  try {
    const b = await getBrowser();
    res.json({ ok: b.isConnected() });
  } catch (e) {
    res.status(503).json({ ok: false, error: (e as Error).message });
  }
});
