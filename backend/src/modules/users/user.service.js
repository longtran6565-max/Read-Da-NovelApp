const bcrypt = require('bcrypt');

const prisma = require('../../prisma/prisma.service');
const { createError } = require('../../common/utils/appError');
const { getPaginationParams, buildPagination } = require('../../common/utils/pagination');
const { sanitizeUser } = require('../../common/utils/response');

const userSelect = {
  id: true,
  fullName: true,
  email: true,
  avatar: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
};

const formatUserProfile = (user) => {
  return {
    ...sanitizeUser(user),
    stats: {
      favoriteCount: user._count.favorites,
      readNovelCount: user._count.histories,
      downloadCount: user._count.downloads,
    },
  };
};

const getProfile = async (userId) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      ...userSelect,
      _count: {
        select: {
          favorites: true,
          histories: true,
          downloads: true,
        },
      },
    },
  });

  if (!user) {
    throw createError(404, 'User not found');
  }

  return formatUserProfile(user);
};

const updateProfile = async (userId, payload) => {
  const user = await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      fullName: payload.fullName,
      avatar: payload.avatar,
    },
    select: {
      ...userSelect,
      _count: {
        select: {
          favorites: true,
          histories: true,
          downloads: true,
        },
      },
    },
  });

  return formatUserProfile(user);
};

const changePassword = async (userId, { currentPassword, newPassword }) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
  });

  if (!user) {
    throw createError(404, 'User not found');
  }

  const matched = await bcrypt.compare(currentPassword, user.password);
  if (!matched) {
    throw createError(400, 'Current password is incorrect');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      password: passwordHash,
      refreshToken: null,
    },
  });
};

const listUsers = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const where = {};

  if (query.status) {
    where.status = query.status;
  }

  if (query.keyword) {
    where.OR = [
      {
        fullName: {
          contains: query.keyword,
        },
      },
      {
        email: {
          contains: query.keyword,
        },
      },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      select: userSelect,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items: users.map(sanitizeUser),
    pagination: buildPagination({ page, limit, total }),
  };
};

const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
    select: userSelect,
  });

  if (!user) {
    throw createError(404, 'User not found');
  }

  return sanitizeUser(user);
};

const toggleBlockUser = async (id) => {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    throw createError(404, 'User not found');
  }

  if (user.role === 'ADMIN') {
    throw createError(400, 'Admin account cannot be blocked');
  }

  return prisma.user.update({
    where: {
      id,
    },
    data: {
      status: user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE',
    },
    select: userSelect,
  });
};

const deleteUser = async (id) => {
  const user = await prisma.user.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      role: true,
    },
  });

  if (!user) {
    throw createError(404, 'User not found');
  }

  if (user.role === 'ADMIN') {
    throw createError(400, 'Admin account cannot be deleted');
  }

  await prisma.user.delete({
    where: {
      id,
    },
  });
};

module.exports = {
  getProfile,
  updateProfile,
  changePassword,
  listUsers,
  getUserById,
  toggleBlockUser,
  deleteUser,
};

