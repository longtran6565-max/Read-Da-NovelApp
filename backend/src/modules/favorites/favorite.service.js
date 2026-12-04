const prisma = require('../../prisma/prisma.service');
const { createError } = require('../../common/utils/appError');

const getFavorites = async (userId) => {
  const favorites = await prisma.favorite.findMany({
    where: {
      userId,
    },
    orderBy: {
      createdAt: 'desc',
    },
    include: {
      novel: {
        include: {
          novelCategories: {
            include: {
              category: true,
            },
          },
        },
      },
    },
  });

  return favorites.map((favorite) => ({
    ...favorite,
    novel: {
      ...favorite.novel,
      categories: favorite.novel.novelCategories.map((item) => item.category),
      novelCategories: undefined,
    },
  }));
};

const addFavorite = async (userId, novelId) => {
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

  return prisma.favorite.upsert({
    where: {
      userId_novelId: {
        userId,
        novelId,
      },
    },
    update: {},
    create: {
      userId,
      novelId,
    },
  });
};

const removeFavorite = async (userId, novelId) => {
  await prisma.favorite.deleteMany({
    where: {
      userId,
      novelId,
    },
  });
};

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
};

