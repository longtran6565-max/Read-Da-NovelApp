const bcrypt = require('bcrypt');

const prisma = require('../../prisma/prisma.service');
const env = require('../../config/env');
const { createError } = require('../../common/utils/appError');
const { sanitizeUser } = require('../../common/utils/response');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
  generateRandomToken,
} = require('../../common/utils/token');

const authUserSelect = {
  id: true,
  fullName: true,
  email: true,
  avatar: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
};

const issueTokens = async (user) => {
  const accessToken = signAccessToken({
    userId: user.id,
    role: user.role,
  });
  const refreshToken = signRefreshToken({
    userId: user.id,
    role: user.role,
  });

  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      refreshToken: hashToken(refreshToken),
    },
  });

  return {
    accessToken,
    refreshToken,
  };
};

const register = async ({ fullName, email, password }) => {
  const existingUser = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (existingUser) {
    throw createError(409, 'Email already exists');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      fullName,
      email,
      password: passwordHash,
    },
    select: authUserSelect,
  });

  const tokens = await issueTokens(user);

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
};

const login = async ({ email, password }) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    throw createError(401, 'Invalid credentials');
  }

  if (user.status !== 'ACTIVE') {
    throw createError(403, 'Account is blocked');
  }

  const passwordValid = await bcrypt.compare(password, user.password);
  if (!passwordValid) {
    throw createError(401, 'Invalid credentials');
  }

  const safeUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    select: authUserSelect,
  });

  const tokens = await issueTokens(user);

  return {
    user: sanitizeUser(safeUser),
    ...tokens,
  };
};

const logout = async (userId) => {
  await prisma.user.update({
    where: {
      id: userId,
    },
    data: {
      refreshToken: null,
    },
  });
};

const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: {
      id: userId,
    },
    select: {
      ...authUserSelect,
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

  return {
    ...sanitizeUser(user),
    stats: {
      favoriteCount: user._count.favorites,
      historyCount: user._count.histories,
      downloadCount: user._count.downloads,
    },
  };
};

const refreshSession = async (refreshToken) => {
  const decoded = verifyRefreshToken(refreshToken);
  const user = await prisma.user.findUnique({
    where: {
      id: decoded.userId,
    },
    select: {
      ...authUserSelect,
      refreshToken: true,
    },
  });

  if (!user) {
    throw createError(401, 'Invalid refresh token');
  }

  if (!user.refreshToken || user.refreshToken !== hashToken(refreshToken)) {
    throw createError(401, 'Refresh token mismatch');
  }

  if (user.status !== 'ACTIVE') {
    throw createError(403, 'Account is blocked');
  }

  const tokens = await issueTokens(user);

  return {
    user: sanitizeUser(user),
    ...tokens,
  };
};

const forgotPassword = async (email) => {
  const user = await prisma.user.findUnique({
    where: {
      email,
    },
  });

  if (!user) {
    return {};
  }

  const rawToken = generateRandomToken();
  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      passwordResetToken: hashToken(rawToken),
      passwordResetExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
    },
  });

  if (env.NODE_ENV === 'production') {
    return {};
  }

  return {
    resetToken: rawToken,
  };
};

const resetPassword = async ({ token, newPassword }) => {
  const hashedToken = hashToken(token);
  const user = await prisma.user.findFirst({
    where: {
      passwordResetToken: hashedToken,
      passwordResetExpiresAt: {
        gt: new Date(),
      },
    },
  });

  if (!user) {
    throw createError(400, 'Reset token is invalid or expired');
  }

  const passwordHash = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({
    where: {
      id: user.id,
    },
    data: {
      password: passwordHash,
      refreshToken: null,
      passwordResetToken: null,
      passwordResetExpiresAt: null,
    },
  });
};

module.exports = {
  register,
  login,
  logout,
  getMe,
  refreshSession,
  forgotPassword,
  resetPassword,
};

