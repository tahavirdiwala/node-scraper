import { describe, expect, it } from 'vitest';
import { pickStrategy } from '../src/scraper/strategies';

describe('pickStrategy', () => {
  it('matches hackernews by URL', () => {
    expect(pickStrategy({ url: 'https://news.ycombinator.com' }).name).toBe('hackernews');
    expect(pickStrategy({ url: 'https://news.ycombinator.com/item?id=1' }).name).toBe('hackernews');
  });

  it('falls back to generic for unknown hosts', () => {
    expect(pickStrategy({ url: 'https://example.com' }).name).toBe('generic');
    expect(pickStrategy({ url: 'https://en.wikipedia.org/wiki/X' }).name).toBe('generic');
  });

  it('honors explicit strategy override even on a matching URL', () => {
    expect(
      pickStrategy({ url: 'https://news.ycombinator.com', strategy: 'generic' }).name,
    ).toBe('generic');
  });

  it('falls back to generic when explicit strategy is unknown', () => {
    expect(
      pickStrategy({ url: 'https://example.com', strategy: 'no-such-strategy' }).name,
    ).toBe('generic');
  });
});
