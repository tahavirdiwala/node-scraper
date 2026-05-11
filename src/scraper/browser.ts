import { Browser, BrowserContext, chromium } from 'playwright';
import { config } from '../config';
import { logger } from '../utils/logger';

let browser: Browser | null = null;

export async function getBrowser(): Promise<Browser> {
  if (browser && browser.isConnected()) return browser;
  logger.info({ headless: config.HEADLESS }, 'launching browser');
  browser = await chromium.launch({
    headless: config.HEADLESS,
    args: [
      '--no-sandbox',
      '--disable-dev-shm-usage',
      '--disable-blink-features=AutomationControlled',
    ],
  });
  browser.on('disconnected', () => {
    logger.warn('browser disconnected');
    browser = null;
  });
  return browser;
}

export async function newContext(): Promise<BrowserContext> {
  const b = await getBrowser();
  return b.newContext({
    userAgent: config.USER_AGENT,
    viewport: { width: 1366, height: 900 },
    ignoreHTTPSErrors: true,
  });
}

export async function shutdownBrowser(): Promise<void> {
  if (!browser) return;
  await browser.close().catch(() => {});
  browser = null;
}
