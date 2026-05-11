import { ScrapeRequest, ScrapeStrategy } from '../types';
import { genericStrategy } from './generic';
import { hackerNewsStrategy } from './hackernews';

// Order matters: more specific strategies first; generic is the fallback.
const strategies: ScrapeStrategy[] = [hackerNewsStrategy, genericStrategy];

export function pickStrategy(req: ScrapeRequest): ScrapeStrategy {
  if (req.strategy) {
    const named = strategies.find((s) => s.name === req.strategy);
    if (named) return named;
  }
  return strategies.find((s) => s.matches(req)) ?? genericStrategy;
}
