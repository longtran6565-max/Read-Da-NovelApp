const { createError } = require('../utils/appError');

const allowRoles = (...roles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(createError(401, 'Unauthorized'));
    }

    if (!roles.includes(req.user.role)) {
      return next(createError(403, 'Forbidden'));
    }

    return next();
  };
};

module.exports = allowRoles;

