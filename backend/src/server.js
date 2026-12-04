/* eslint-disable no-console */
const app = require('./app');
const env = require('./config/env');
const { connectDatabase, prisma } = require('./config/database');

const startServer = async () => {
  await connectDatabase();

  app.listen(env.PORT, () => {
    console.info(`NovelReader backend is running on port ${env.PORT}`);
  });
};

startServer().catch(async (error) => {
  console.error('Failed to start server', error);
  await prisma.$disconnect();
  process.exit(1);
});

const shutdown = async () => {
  await prisma.$disconnect();
  process.exit(0);
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
