# node-scraper

Playwright-based dynamic scraper service. Single REST endpoint, pluggable extraction strategies, retry with exponential backoff, network-request interception.

## Endpoints

- `GET /healthz` — liveness
- `GET /readyz` — checks browser is connected
- `POST /scrape` — see body schema below

### `POST /scrape`

```json
{
  "url": "https://example.com",
  "strategy": "generic",
  "waitFor": "main",
  "scroll": false,
  "capturedRequests": ["/api/", "graphql"],
  "cookies": [{ "name": "sid", "value": "...", "domain": "example.com" }],
  "headers": { "X-Tenant": "abc" }
}
```

Response:

```json
{
  "url": "...",
  "finalUrl": "...",
  "status": 200,
  "data": { "title": "...", "meta": {}, "headings": [], "links": [], "jsonLd": [], "textPreview": "..." },
  "capturedRequests": [{ "url": "...", "method": "POST", "body": {} }],
  "durationMs": 1234
}
```

## Adding a strategy

1. Create `src/scraper/strategies/<name>.ts` exporting a `ScrapeStrategy`.
2. Register it in `src/scraper/strategies/index.ts`.
3. Either set `matches()` to auto-detect by URL, or pass `strategy: "<name>"` explicitly.

## Local dev

```bash
cp .env.example .env
npm install
npm run playwright:install
npm run dev
```

## Production

```bash
docker build -t node-scraper .
docker run --rm -p 3000:3000 --env-file .env node-scraper
```

## Design notes

- Browser is launched once, lazily, and reused. One context per request → cookie isolation.
- Retries only on transient errors (timeouts, net errors, detached frames). Application-level failures (4xx HTML, missing selectors) bubble up so the caller can decide.
- Strategies are pure: take a `Page`, return JSON. Easy to test in isolation.
- Strict input validation via zod. No user-controlled options reach Playwright without going through the schema.
