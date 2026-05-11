import { Page } from 'playwright';
import { ScrapeRequest, ScrapeStrategy } from '../types';

/// Example domain-specific strategy. Demonstrates how a real target gets a custom extractor.
export const hackerNewsStrategy: ScrapeStrategy = {
  name: 'hackernews',
  matches: (req: ScrapeRequest) => /news\.ycombinator\.com/.test(req.url),

  async extract(page: Page): Promise<unknown> {
    await page.waitForSelector('tr.athing', { timeout: 15_000 });
    return page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('tr.athing')).slice(0, 30);
      return rows.map((row) => {
        const titleEl = row.querySelector('span.titleline > a');
        const sub = row.nextElementSibling;
        const score = sub?.querySelector('span.score')?.textContent ?? null;
        const user = sub?.querySelector('a.hnuser')?.textContent ?? null;
        return {
          id: row.getAttribute('id'),
          title: titleEl?.textContent ?? null,
          url: (titleEl as HTMLAnchorElement | null)?.href ?? null,
          score,
          user,
        };
      });
    });
  },
};
