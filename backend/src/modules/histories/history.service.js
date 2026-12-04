const prisma = require('../../prisma/prisma.service');

const getHistories = async (userId) => {
  return prisma.readingHistory.findMany({
    where: {
      userId,
    },
    orderBy: {
      updatedAt: 'desc',
    },
    include: {
      novel: true,
      chapter: {
        select: {
          id: true,
          title: true,
          chapterNumber: true,
        },
      },
    },
  });
};

const saveHistory = async (userId, payload) => {
  return prisma.readingHistory.upsert({
    where: {
      userId_novelId: {
        userId,
        novelId: payload.novelId,
      },
    },
    update: {
      chapterId: payload.chapterId,
      lastReadPosition: payload.lastReadPosition || 0,
      progressPercent: payload.progressPercent || 0,
    },
    create: {
      userId,
      novelId: payload.novelId,
      chapterId: payload.chapterId,
      lastReadPosition: payload.lastReadPosition || 0,
      progressPercent: payload.progressPercent || 0,
    },
  });
};

const deleteHistory = async (userId, id) => {
  await prisma.readingHistory.deleteMany({
    where: {
      id,
      userId,
    },
  });
};

const clearHistories = async (userId) => {
  await prisma.readingHistory.deleteMany({
    where: {
      userId,
    },
  });
};

module.exports = {
  getHistories,
  saveHistory,
  deleteHistory,
  clearHistories,
};

