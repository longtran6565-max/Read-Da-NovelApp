const prisma = require('../../prisma/prisma.service');
const { createError } = require('../utils/appError');
const { verifyAccessToken } = require('../utils/token');

const extractBearerToken = (authorizationHeader = '') => {
  if (!authorizationHeader.startsWith('Bearer ')) {
    return null;
  }

  return authorizationHeader.replace('Bearer ', '').trim();
};

const loadUserFromToken = async (token) => {
  const decoded = verifyAccessToken(token);
  const user = await prisma.user.findUnique({
    where: {
      id: decoded.userId,
    },
    select: {
      id: true,
      fullName: true,
      email: true,
      avatar: true,
      role: true,
      status: true,
    },
  });

  if (!user) {
    throw createError(401, 'User not found');
  }

  if (user.status !== 'ACTIVE') {
    throw createError(403, 'Account is blocked');
  }

  return user;
};

const authenticate = async (req, _res, next) => {
  try {
    const token = extractBearerToken(req.headers.authorization);

    if (!token) {
      return next(createError(401, 'Unauthorized'));
    }

    req.user = await loadUserFromToken(token);
    return next();
  } catch (error) {
    return next(createError(401, 'Invalid or expired token'));
  }
};

const optionalAuth = async (req, _res, next) => {
  try {
    const token = extractBearerToken(req.headers.authorization);

    if (!token) {
      return next();
    }

    req.user = await loadUserFromToken(token);
    return next();
  } catch (_error) {
    return next();
  }
};

module.exports = {
  authenticate,
  optionalAuth,
};

