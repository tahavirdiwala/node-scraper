import { Page } from 'playwright';
import { ScrapeRequest, ScrapeStrategy } from '../types';

export const genericStrategy: ScrapeStrategy = {
  name: 'generic',
  matches: () => true,

  async extract(page: Page, req: ScrapeRequest): Promise<unknown> {
    if (req.scroll) await autoScroll(page);

    return page.evaluate(() => {
      const meta: Record<string, string> = {};
      document.querySelectorAll('meta').forEach((el) => {
        const k = el.getAttribute('name') || el.getAttribute('property');
        const v = el.getAttribute('content');
        if (k && v) meta[k] = v;
      });

      const links = Array.from(document.querySelectorAll('a[href]'))
        .slice(0, 200)
        .map((a) => ({
          href: (a as HTMLAnchorElement).href,
          text: (a.textContent ?? '').trim().slice(0, 200),
        }));

      const headings = Array.from(document.querySelectorAll('h1,h2,h3'))
        .slice(0, 100)
        .map((h) => ({ tag: h.tagName.toLowerCase(), text: (h.textContent ?? '').trim() }));

      const jsonLd = Array.from(
        document.querySelectorAll('script[type="application/ld+json"]'),
      ).flatMap((s) => {
        try {
          return [JSON.parse(s.textContent || 'null')];
        } catch {
          return [];
        }
      });

      return {
        title: document.title,
        meta,
        headings,
        links,
        jsonLd,
        textPreview: (document.body?.innerText ?? '').slice(0, 5_000),
      };
    });
  },
};

async function autoScroll(page: Page): Promise<void> {
  await page.evaluate(async () => {
    await new Promise<void>((resolve) => {
      let total = 0;
      const step = 600;
      const timer = setInterval(() => {
        window.scrollBy(0, step);
        total += step;
        if (total >= document.body.scrollHeight) {
          clearInterval(timer);
          resolve();
        }
      }, 200);
    });
  });
}
