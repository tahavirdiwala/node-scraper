import { Router } from 'express';
import { z } from 'zod';
import { HttpError } from '../middleware/error';
import { scrape } from '../scraper/scraper';

const bodySchema = z.object({
  url: z.string().url(),
  strategy: z.string().optional(),
  waitFor: z.string().optional(),
  scroll: z.boolean().optional(),
  capturedRequests: z.array(z.string()).optional(),
  cookies: z
    .array(
      z.object({
        name: z.string(),
        value: z.string(),
        domain: z.string(),
        path: z.string().optional(),
      }),
    )
    .optional(),
  headers: z.record(z.string()).optional(),
});

export const scrapeRouter: Router = Router();

scrapeRouter.post('/scrape', async (req, res, next) => {
  try {
    const parsed = bodySchema.safeParse(req.body);
    if (!parsed.success) {
      throw new HttpError(400, 'invalid request', parsed.error.flatten());
    }
    const result = await scrape(parsed.data);
    res.json(result);
  } catch (err) {
    next(err);
  }
});
