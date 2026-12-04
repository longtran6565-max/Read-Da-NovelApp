const { validationResult } = require('express-validator');
const { sendError } = require('../utils/response');

const validate = (validations = []) => {
  return async (req, res, next) => {
    for (const validation of validations) {
      await validation.run(req);
    }

    const errors = validationResult(req);

    if (errors.isEmpty()) {
      return next();
    }

    return sendError(res, {
      statusCode: 422,
      message: 'Validation failed',
      errors: errors.array().map((item) => ({
        field: item.path,
        message: item.msg,
      })),
    });
  };
};

module.exports = validate;

