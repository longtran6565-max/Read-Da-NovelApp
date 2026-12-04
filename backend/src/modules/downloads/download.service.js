const prisma = require('../../prisma/prisma.service');
const { createError } = require('../../common/utils/appError');

const getDownloads = async (userId) => {
  return prisma.download.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: 'desc',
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

const createDownload = async (userId, payload) => {
  const chapter = await prisma.chapter.findUnique({
    where: {
      id: payload.chapterId,
    },
    select: {
      id: true,
      novelId: true,
    },
  });

  if (!chapter || chapter.novelId !== payload.novelId) {
    throw createError(400, 'Novel and chapter do not match');
  }

  return prisma.download.upsert({
    where: {
      userId_chapterId: {
        userId,
        chapterId: payload.chapterId,
      },
    },
    update: {
      novelId: payload.novelId,
    },
    create: {
      userId,
      novelId: payload.novelId,
      chapterId: payload.chapterId,
    },
  });
};

const deleteDownload = async (userId, id) => {
  await prisma.download.deleteMany({
    where: {
      id,
      userId,
    },
  });
};

module.exports = {
  getDownloads,
  createDownload,
  deleteDownload,
};

