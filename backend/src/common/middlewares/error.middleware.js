const { Prisma } = require('@prisma/client');
const { sendError } = require('../utils/response');

const notFoundHandler = (req, res) => {
  return sendError(res, {
    statusCode: 404,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (error, _req, res, _next) => {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return sendError(res, {
        statusCode: 409,
        message: 'Duplicate resource',
        errors: [error.meta],
      });
    }

    if (error.code === 'P2025') {
      return sendError(res, {
        statusCode: 404,
        message: 'Resource not found',
      });
    }
  }

  return sendError(res, {
    statusCode: error.statusCode || 500,
    message: error.message || 'Internal server error',
    errors: error.errors || [],
  });
};

module.exports = {
  notFoundHandler,
  errorHandler,
};

