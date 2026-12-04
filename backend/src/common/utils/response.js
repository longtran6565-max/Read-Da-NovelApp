const sendSuccess = (res, { statusCode = 200, message = 'Success', data = {}, pagination } = {}) => {
  const payload = {
    success: true,
    message,
    data,
  };

  if (pagination) {
    payload.pagination = pagination;
  }

  return res.status(statusCode).json(payload);
};

const sendError = (res, { statusCode = 400, message = 'Error message', errors = [] } = {}) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
};

const sanitizeUser = (user) => {
  if (!user) {
    return null;
  }

  const {
    password: _password,
    refreshToken: _refreshToken,
    passwordResetToken: _passwordResetToken,
    passwordResetExpiresAt: _passwordResetExpiresAt,
    ...safeUser
  } = user;

  return safeUser;
};

module.exports = {
  sendSuccess,
  sendError,
  sanitizeUser,
};
