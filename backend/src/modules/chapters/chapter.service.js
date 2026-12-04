const prisma = require('../../prisma/prisma.service');
const { createError } = require('../../common/utils/appError');

const listByNovel = async (novelId) => {
  const novel = await prisma.novel.findUnique({
    where: {
      id: novelId,
    },
    select: {
      id: true,
    },
  });

  if (!novel) {
    throw createError(404, 'Novel not found');
  }

  return prisma.chapter.findMany({
    where: {
      novelId,
    },
    orderBy: {
      chapterNumber: 'asc',
    },
    select: {
      id: true,
      title: true,
      chapterNumber: true,
      viewCount: true,
      createdAt: true,
      updatedAt: true,
    },
  });
};

const getById = async (id, userId) => {
  const chapter = await prisma.chapter.findUnique({
    where: {
      id,
    },
    include: {
      novel: {
        select: {
          id: true,
          title: true,
          slug: true,
        },
      },
    },
  });

  if (!chapter) {
    throw createError(404, 'Chapter not found');
  }

  await prisma.$transaction(async (transaction) => {
    await transaction.chapter.update({
      where: {
        id,
      },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });

    await transaction.novel.update({
      where: {
        id: chapter.novelId,
      },
      data: {
        viewCount: {
          increment: 1,
        },
      },
    });

    if (!userId) {
      return;
    }

    await transaction.readingHistory.upsert({
      where: {
        userId_novelId: {
          userId,
          novelId: chapter.novelId,
        },
      },
      update: {
        chapterId: chapter.id,
      },
      create: {
        userId,
        novelId: chapter.novelId,
        chapterId: chapter.id,
        lastReadPosition: 0,
        progressPercent: 0,
      },
    });
  });

  const [previousChapter, nextChapter] = await Promise.all([
    prisma.chapter.findFirst({
      where: {
        novelId: chapter.novelId,
        chapterNumber: {
          lt: chapter.chapterNumber,
        },
      },
      orderBy: {
        chapterNumber: 'desc',
      },
      select: {
        id: true,
        chapterNumber: true,
      },
    }),
    prisma.chapter.findFirst({
      where: {
        novelId: chapter.novelId,
        chapterNumber: {
          gt: chapter.chapterNumber,
        },
      },
      orderBy: {
        chapterNumber: 'asc',
      },
      select: {
        id: true,
        chapterNumber: true,
      },
    }),
  ]);

  return {
    ...chapter,
    viewCount: chapter.viewCount + 1,
    previousChapterId: previousChapter ? previousChapter.id : null,
    nextChapterId: nextChapter ? nextChapter.id : null,
  };
};

const createChapter = async (payload) => {
  const novel = await prisma.novel.findUnique({
    where: {
      id: payload.novelId,
    },
    select: {
      id: true,
    },
  });

  if (!novel) {
    throw createError(404, 'Novel not found');
  }

  return prisma.chapter.create({
    data: payload,
  });
};

const updateChapter = async (id, payload) => {
  const chapter = await prisma.chapter.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
    },
  });

  if (!chapter) {
    throw createError(404, 'Chapter not found');
  }

  return prisma.chapter.update({
    where: {
      id,
    },
    data: payload,
  });
};

const deleteChapter = async (id) => {
  const chapter = await prisma.chapter.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
    },
  });

  if (!chapter) {
    throw createError(404, 'Chapter not found');
  }

  await prisma.chapter.delete({
    where: {
      id,
    },
  });
};

module.exports = {
  listByNovel,
  getById,
  createChapter,
  updateChapter,
  deleteChapter,
};

