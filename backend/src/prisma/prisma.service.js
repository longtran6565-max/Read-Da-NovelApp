const { PrismaClient } = require('@prisma/client');

const prisma = global.__novelReaderPrisma || new PrismaClient();

if (process.env.NODE_ENV !== 'production') {
  global.__novelReaderPrisma = prisma;
}

module.exports = prisma;

