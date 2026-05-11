import { describe, expect, it, vi } from 'vitest';
import { withRetry } from '../src/utils/retry';

describe('withRetry', () => {
  it('returns immediately on first success', async () => {
    const fn = vi.fn(async () => 'ok');
    const r = await withRetry('t', fn, { retries: 3, baseDelayMs: 1 });
    expect(r).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('retries until success', async () => {
    let n = 0;
    const fn = vi.fn(async () => {
      n += 1;
      if (n < 3) throw new Error('boom');
      return 'ok';
    });
    const r = await withRetry('t', fn, { retries: 5, baseDelayMs: 1 });
    expect(r).toBe('ok');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('throws after exhausting retries (calls fn = retries + 1 times)', async () => {
    const fn = vi.fn(async () => {
      throw new Error('boom');
    });
    await expect(withRetry('t', fn, { retries: 2, baseDelayMs: 1 })).rejects.toThrow('boom');
    expect(fn).toHaveBeenCalledTimes(3);
  });

  it('does not retry when shouldRetry returns false', async () => {
    const fn = vi.fn(async () => {
      throw new Error('terminal');
    });
    await expect(
      withRetry('t', fn, { retries: 5, baseDelayMs: 1, shouldRetry: () => false }),
    ).rejects.toThrow('terminal');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  it('preserves the original error after exhaustion', async () => {
    const e = new Error('specific failure');
    const fn = vi.fn(async () => {
      throw e;
    });
    await expect(withRetry('t', fn, { retries: 1, baseDelayMs: 1 })).rejects.toBe(e);
  });

  it('caps delay at maxDelayMs', async () => {
    const start = Date.now();
    let n = 0;
    const fn = vi.fn(async () => {
      n += 1;
      if (n < 4) throw new Error('boom');
      return 'ok';
    });
    await withRetry('t', fn, { retries: 5, baseDelayMs: 1, maxDelayMs: 10 });
    const elapsed = Date.now() - start;
    // 3 retries each capped at 10ms (+30% jitter) → ~ <60ms total
    expect(elapsed).toBeLessThan(200);
  });
});
