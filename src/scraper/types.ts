import { Page } from 'playwright';

export interface ScrapeRequest {
  url: string;
  strategy?: string;
  waitFor?: string;
  scroll?: boolean;
  capturedRequests?: string[];
  cookies?: Array<{
    name: string;
    value: string;
    domain: string;
    path?: string;
  }>;
  headers?: Record<string, string>;
}

export interface ScrapeResult {
  url: string;
  finalUrl: string;
  status: number;
  data: unknown;
  capturedRequests?: Array<{ url: string; method: string; body: unknown }>;
  durationMs: number;
}

export interface ScrapeStrategy {
  name: string;
  matches(req: ScrapeRequest): boolean;
  extract(page: Page, req: ScrapeRequest): Promise<unknown>;
}
