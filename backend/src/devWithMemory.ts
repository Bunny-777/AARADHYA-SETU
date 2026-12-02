import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import { createApp } from './app';
import { env } from './config/env';
import { seedDatabase } from './seed/seed';

async function start(): Promise<void> {
  const mongod = await MongoMemoryServer.create();
  const uri = mongod.getUri();
  await mongoose.connect(uri);
  console.info(`Connected to in-memory MongoDB at ${uri}`);

  const seeded = await seedDatabase();
  console.info(
    `Auto-seeded ${seeded.bookings} bookings and ${seeded.notifications} notifications.`
  );

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    console.info(`Puja Flow API listening on http://localhost:${env.PORT}`);
  });

  const shutdown = async () => {
    server.close(async () => {
      await mongoose.disconnect();
      await mongod.stop();
      process.exit(0);
    });
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  console.error('Failed to start in-memory backend server:', err);
  process.exit(1);
});
