const prisma = require('../../prisma/prisma.service');
const { createError } = require('../../common/utils/appError');
const slugify = require('../../common/utils/slugify');

const ensureCategorySlug = async (name, currentId) => {
  const baseSlug = slugify(name);
  const existingCategory = await prisma.category.findUnique({
    where: {
      slug: baseSlug,
    },
    select: {
      id: true,
    },
  });

  if (!existingCategory || existingCategory.id === currentId) {
    return baseSlug;
  }

  return `${baseSlug}-${Date.now()}`;
};

const listCategories = async () => {
  return prisma.category.findMany({
    orderBy: {
      name: 'asc',
    },
  });
};

const getCategoryById = async (id) => {
  const category = await prisma.category.findUnique({
    where: {
      id,
    },
    include: {
      novelCategories: {
        include: {
          novel: true,
        },
      },
    },
  });

  if (!category) {
    throw createError(404, 'Category not found');
  }

  return {
    ...category,
    novels: category.novelCategories.map((item) => item.novel),
    novelCategories: undefined,
  };
};

const createCategory = async (payload) => {
  const slug = await ensureCategorySlug(payload.name);

  return prisma.category.create({
    data: {
      ...payload,
      slug,
    },
  });
};

const updateCategory = async (id, payload) => {
  const category = await prisma.category.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
    },
  });

  if (!category) {
    throw createError(404, 'Category not found');
  }

  const slug = payload.name ? await ensureCategorySlug(payload.name, id) : undefined;
  return prisma.category.update({
    where: {
      id,
    },
    data: {
      ...payload,
      slug,
    },
  });
};

const deleteCategory = async (id) => {
  const category = await prisma.category.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
    },
  });

  if (!category) {
    throw createError(404, 'Category not found');
  }

  await prisma.category.delete({
    where: {
      id,
    },
  });
};

module.exports = {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};

