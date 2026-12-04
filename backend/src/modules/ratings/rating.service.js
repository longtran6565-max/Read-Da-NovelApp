const prisma = require('../../prisma/prisma.service');
const { createError } = require('../../common/utils/appError');

const syncNovelAverageRating = async (novelId) => {
  const aggregate = await prisma.rating.aggregate({
    where: {
      novelId,
    },
    _avg: {
      score: true,
    },
  });

  await prisma.novel.update({
    where: {
      id: novelId,
    },
    data: {
      averageRating: aggregate._avg.score || 0,
    },
  });
};

const listByNovel = async (novelId) => {
  const [ratings, aggregate] = await Promise.all([
    prisma.rating.findMany({
      where: {
        novelId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            avatar: true,
          },
        },
      },
    }),
    prisma.rating.aggregate({
      where: {
        novelId,
      },
      _avg: {
        score: true,
      },
      _count: {
        id: true,
      },
    }),
  ]);

  return {
    averageScore: aggregate._avg.score || 0,
    totalRatings: aggregate._count.id,
    items: ratings,
  };
};

const createRating = async (userId, payload) => {
  const existingRating = await prisma.rating.findUnique({
    where: {
      userId_novelId: {
        userId,
        novelId: payload.novelId,
      },
    },
    select: {
      id: true,
    },
  });

  if (existingRating) {
    throw createError(409, 'You have already rated this novel');
  }

  const rating = await prisma.rating.create({
    data: {
      userId,
      novelId: payload.novelId,
      score: payload.score,
    },
  });

  await syncNovelAverageRating(payload.novelId);
  return rating;
};

const updateRating = async (id, userId, role, payload) => {
  const rating = await prisma.rating.findUnique({
    where: {
      id,
    },
  });

  if (!rating) {
    throw createError(404, 'Rating not found');
  }

  if (rating.userId !== userId && role !== 'ADMIN') {
    throw createError(403, 'You cannot update this rating');
  }

  const updatedRating = await prisma.rating.update({
    where: {
      id,
    },
    data: {
      score: payload.score,
    },
  });

  await syncNovelAverageRating(updatedRating.novelId);
  return updatedRating;
};

const deleteRating = async (id, userId, role) => {
  const rating = await prisma.rating.findUnique({
    where: {
      id,
    },
  });

  if (!rating) {
    throw createError(404, 'Rating not found');
  }

  if (rating.userId !== userId && role !== 'ADMIN') {
    throw createError(403, 'You cannot delete this rating');
  }

  await prisma.rating.delete({
    where: {
      id,
    },
  });

  await syncNovelAverageRating(rating.novelId);
};

module.exports = {
  listByNovel,
  createRating,
  updateRating,
  deleteRating,
};

