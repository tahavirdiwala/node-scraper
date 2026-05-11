import express from 'express';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { errorHandler } from '../src/middleware/error';
import { scrapeRouter } from '../src/routes/scrape';

// Validates the route's input contract without launching a real browser.
// Schema rejection happens before scrape() is ever called.
describe('POST /scrape — input validation', () => {
  let server: ReturnType<express.Application['listen']>;
  let baseUrl: string;

  beforeAll(async () => {
    const app = express();
    app.use(express.json());
    app.use(scrapeRouter);
    app.use(errorHandler);
    await new Promise<void>((resolve) => {
      server = app.listen(0, () => resolve());
    });
    const addr = server.address();
    if (!addr || typeof addr === 'string') throw new Error('no address');
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  });

  it('rejects missing url', async () => {
    const r = await fetch(`${baseUrl}/scrape`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({}),
    });
    expect(r.status).toBe(400);
  });

  it('rejects non-URL string', async () => {
    const r = await fetch(`${baseUrl}/scrape`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ url: 'not-a-url' }),
    });
    expect(r.status).toBe(400);
  });

  it('rejects malformed cookies', async () => {
    const r = await fetch(`${baseUrl}/scrape`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        url: 'https://example.com',
        cookies: [{ name: 'sid' }],
      }),
    });
    expect(r.status).toBe(400);
  });
});
