const prisma = require('../../prisma/prisma.service');
const { createError } = require('../../common/utils/appError');
const { getPaginationParams, buildPagination } = require('../../common/utils/pagination');
const slugify = require('../../common/utils/slugify');

const novelInclude = {
  novelCategories: {
    include: {
      category: true,
    },
  },
  _count: {
    select: {
      chapters: true,
      favorites: true,
      ratings: true,
      comments: true,
    },
  },
};

const formatNovel = (novel) => {
  const categories = novel.novelCategories.map((item) => item.category);
  return {
    ...novel,
    categories,
    chapterCount: novel._count.chapters,
    favoriteCount: novel._count.favorites,
    ratingCount: novel._count.ratings,
    commentCount: novel._count.comments,
    novelCategories: undefined,
    _count: undefined,
  };
};

const buildNovelWhere = (query) => {
  const where = {};

  if (query.keyword) {
    where.OR = [
      {
        title: {
          contains: query.keyword,
        },
      },
      {
        author: {
          contains: query.keyword,
        },
      },
    ];
  }

  if (query.categoryId) {
    where.novelCategories = {
      some: {
        categoryId: query.categoryId,
      },
    };
  }

  if (query.status) {
    where.status = query.status;
  }

  return where;
};

const buildNovelOrderBy = (sortBy) => {
  if (sortBy === 'popular') {
    return [{ viewCount: 'desc' }, { updatedAt: 'desc' }];
  }

  if (sortBy === 'rating') {
    return [{ averageRating: 'desc' }, { updatedAt: 'desc' }];
  }

  return [{ updatedAt: 'desc' }];
};

const ensureNovelSlug = async (title, currentId) => {
  const baseSlug = slugify(title);
  const existingNovel = await prisma.novel.findUnique({
    where: {
      slug: baseSlug,
    },
    select: {
      id: true,
    },
  });

  if (!existingNovel || existingNovel.id === currentId) {
    return baseSlug;
  }

  return `${baseSlug}-${Date.now()}`;
};

const listNovels = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const where = buildNovelWhere(query);
  const orderBy = buildNovelOrderBy(query.sortBy);

  const [items, total] = await Promise.all([
    prisma.novel.findMany({
      where,
      skip,
      take: limit,
      orderBy,
      include: novelInclude,
    }),
    prisma.novel.count({ where }),
  ]);

  return {
    items: items.map(formatNovel),
    pagination: buildPagination({ page, limit, total }),
  };
};

const listFeaturedNovels = async () => {
  const novels = await prisma.novel.findMany({
    take: 8,
    orderBy: [{ averageRating: 'desc' }, { viewCount: 'desc' }],
    include: novelInclude,
  });

  return novels.map(formatNovel);
};

const listLatestNovels = async () => {
  const novels = await prisma.novel.findMany({
    take: 8,
    orderBy: {
      updatedAt: 'desc',
    },
    include: novelInclude,
  });

  return novels.map(formatNovel);
};

const listPopularNovels = async () => {
  const novels = await prisma.novel.findMany({
    take: 8,
    orderBy: {
      viewCount: 'desc',
    },
    include: novelInclude,
  });

  return novels.map(formatNovel);
};

const searchNovels = async (query) => {
  return listNovels(query);
};

const getNovelById = async (id) => {
  const novel = await prisma.novel.findUnique({
    where: {
      id,
    },
    include: {
      ...novelInclude,
      chapters: {
        select: {
          id: true,
          title: true,
          chapterNumber: true,
          viewCount: true,
          createdAt: true,
        },
        orderBy: {
          chapterNumber: 'asc',
        },
      },
      comments: {
        where: {
          status: 'VISIBLE',
        },
        take: 10,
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
      },
    },
  });

  if (!novel) {
    throw createError(404, 'Novel not found');
  }

  return formatNovel(novel);
};

const createNovel = async (payload) => {
  const slug = await ensureNovelSlug(payload.title);
  const categoryIds = payload.categoryIds || [];

  const novel = await prisma.novel.create({
    data: {
      title: payload.title,
      slug,
      description: payload.description,
      coverImage: payload.coverImage,
      author: payload.author,
      status: payload.status || 'ONGOING',
      novelCategories: {
        create: categoryIds.map((categoryId) => ({
          categoryId,
        })),
      },
    },
    include: novelInclude,
  });

  return formatNovel(novel);
};

const updateNovel = async (id, payload) => {
  const existingNovel = await prisma.novel.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      title: true,
    },
  });

  if (!existingNovel) {
    throw createError(404, 'Novel not found');
  }

  const slug = payload.title ? await ensureNovelSlug(payload.title, id) : undefined;
  const categoryIds = payload.categoryIds;

  const novel = await prisma.novel.update({
    where: {
      id,
    },
    data: {
      title: payload.title,
      slug,
      description: payload.description,
      coverImage: payload.coverImage,
      author: payload.author,
      status: payload.status,
      novelCategories:
        categoryIds === undefined
          ? undefined
          : {
              deleteMany: {},
              create: categoryIds.map((categoryId) => ({
                categoryId,
              })),
            },
    },
    include: novelInclude,
  });

  return formatNovel(novel);
};

const deleteNovel = async (id) => {
  const existingNovel = await prisma.novel.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
    },
  });

  if (!existingNovel) {
    throw createError(404, 'Novel not found');
  }

  await prisma.novel.delete({
    where: {
      id,
    },
  });
};

module.exports = {
  listNovels,
  listFeaturedNovels,
  listLatestNovels,
  listPopularNovels,
  searchNovels,
  getNovelById,
  createNovel,
  updateNovel,
  deleteNovel,
};

