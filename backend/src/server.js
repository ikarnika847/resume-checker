import { createApp } from './app.js';
import { connectDatabase } from './config/db.js';
import { assertStartupEnv, env } from './config/env.js';
import { closePdfBrowser } from './services/pdf.service.js';

async function bootstrap() {
  assertStartupEnv();
  await connectDatabase();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.log(`ResumePulse AI server running on http://localhost:${env.PORT}`);
  });

  const shutdown = async (signal) => {
    console.log(`\nReceived ${signal}. Gracefully shutting down...`);
    await closePdfBrowser();
    server.close(() => {
      process.exit(0);
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

bootstrap().catch((err) => {
  console.error('Failed to start backend server:', err.message);
  process.exit(1);
});
