import { z } from 'zod';

const schema = z.object({
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
  HEADLESS: z
    .string()
    .default('true')
    .transform((v) => v.toLowerCase() === 'true'),
  NAV_TIMEOUT_MS: z.coerce.number().int().positive().default(30_000),
  SCRAPE_TIMEOUT_MS: z.coerce.number().int().positive().default(60_000),
  MAX_RETRIES: z.coerce.number().int().min(0).default(2),
  USER_AGENT: z.string().default('Mozilla/5.0 (compatible; CrawlerBot/0.1)'),
});

export type Config = z.infer<typeof schema>;

export const config: Config = schema.parse(process.env);
