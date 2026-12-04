const prisma = require('../prisma/prisma.service');

const connectDatabase = async () => {
  await prisma.$connect();
};

module.exports = {
  prisma,
  connectDatabase,
};

