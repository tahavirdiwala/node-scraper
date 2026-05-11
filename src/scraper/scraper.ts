import { BrowserContext, Page, Request } from 'playwright';
import { config } from '../config';
import { logger } from '../utils/logger';
import { withRetry } from '../utils/retry';
import { newContext } from './browser';
import { pickStrategy } from './strategies';
import { ScrapeRequest, ScrapeResult } from './types';

export async function scrape(req: ScrapeRequest): Promise<ScrapeResult> {
  const start = Date.now();
  return withRetry(`scrape ${req.url}`, () => runOnce(req), {
    retries: config.MAX_RETRIES,
    shouldRetry: isRetryable,
  }).then((r) => ({ ...r, durationMs: Date.now() - start }));
}

async function runOnce(req: ScrapeRequest): Promise<Omit<ScrapeResult, 'durationMs'>> {
  let ctx: BrowserContext | null = null;
  let page: Page | null = null;
  const captured: ScrapeResult['capturedRequests'] = [];

  try {
    ctx = await newContext();

    if (req.cookies?.length) await ctx.addCookies(req.cookies);
    if (req.headers) await ctx.setExtraHTTPHeaders(req.headers);

    page = await ctx.newPage();
    page.setDefaultNavigationTimeout(config.NAV_TIMEOUT_MS);
    page.setDefaultTimeout(config.SCRAPE_TIMEOUT_MS);

    if (req.capturedRequests?.length) attachInterceptor(page, req.capturedRequests, captured!);

    const response = await page.goto(req.url, { waitUntil: 'domcontentloaded' });
    if (req.waitFor) await page.waitForSelector(req.waitFor, { timeout: config.SCRAPE_TIMEOUT_MS });

    const strategy = pickStrategy(req);
    logger.debug({ url: req.url, strategy: strategy.name }, 'extracting');
    const data = await strategy.extract(page, req);

    return {
      url: req.url,
      finalUrl: page.url(),
      status: response?.status() ?? 0,
      data,
      capturedRequests: captured,
    };
  } finally {
    await page?.close().catch(() => {});
    await ctx?.close().catch(() => {});
  }
}

function attachInterceptor(
  page: Page,
  patterns: string[],
  out: NonNullable<ScrapeResult['capturedRequests']>,
): void {
  const matchers = patterns.map((p) => new RegExp(p));
  page.on('request', (req: Request) => {
    if (!matchers.some((m) => m.test(req.url()))) return;
    let body: unknown = null;
    try {
      body = req.postDataJSON();
    } catch {
      body = req.postData();
    }
    out.push({ url: req.url(), method: req.method(), body });
  });
}

function isRetryable(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err);
  return /timeout|net::|ERR_|navigation|frame was detached/i.test(msg);
}
