const { param } = require('express-validator');

const favoriteNovelParamValidator = [param('novelId').isUUID().withMessage('Novel id is invalid')];

module.exports = {
  favoriteNovelParamValidator,
};

