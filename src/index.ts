import 'dotenv/config';
import express from 'express';
import pinoHttp from 'pino-http';
import { config } from './config';
import { errorHandler } from './middleware/error';
import { healthRouter } from './routes/health';
import { scrapeRouter } from './routes/scrape';
import { shutdownBrowser } from './scraper/browser';
import { logger } from './utils/logger';

const app = express();
app.use(express.json({ limit: '1mb' }));
app.use(pinoHttp({ logger }));
app.use(healthRouter);
app.use(scrapeRouter);
app.use(errorHandler);

const server = app.listen(config.PORT, () => {
  logger.info({ port: config.PORT }, 'node-scraper listening');
});

async function shutdown(signal: string): Promise<void> {
  logger.info({ signal }, 'shutting down');
  server.close(() => logger.info('http server closed'));
  await shutdownBrowser();
  setTimeout(() => process.exit(0), 1000).unref();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('unhandledRejection', (err) => logger.error({ err }, 'unhandledRejection'));
