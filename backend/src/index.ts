import mongoose from 'mongoose';
import { createApp } from './app';
import { env } from './config/env';

async function start(): Promise<void> {
  await mongoose.connect(env.MONGODB_URI);
  console.info(`Connected to MongoDB at ${env.MONGODB_URI}`);

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.info(`Puja Flow API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.disconnect();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start backend server:', err);
  process.exit(1);
});
