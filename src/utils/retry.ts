import { logger } from './logger';

export interface RetryOptions {
  retries: number;
  baseDelayMs?: number;
  maxDelayMs?: number;
  shouldRetry?: (err: unknown) => boolean;
}

export async function withRetry<T>(
  label: string,
  fn: () => Promise<T>,
  opts: RetryOptions,
): Promise<T> {
  const base = opts.baseDelayMs ?? 500;
  const max = opts.maxDelayMs ?? 8_000;
  let attempt = 0;
  let lastErr: unknown;

  while (attempt <= opts.retries) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (opts.shouldRetry && !opts.shouldRetry(err)) throw err;
      if (attempt === opts.retries) break;

      const jitter = Math.random() * 0.3 + 0.85;
      const delay = Math.min(max, base * 2 ** attempt) * jitter;
      logger.warn({ label, attempt, delay, err: errMsg(err) }, 'retrying');
      await sleep(delay);
      attempt += 1;
    }
  }

  throw lastErr;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

const errMsg = (e: unknown) => (e instanceof Error ? e.message : String(e));
