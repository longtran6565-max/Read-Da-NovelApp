const { body, param } = require('express-validator');

const ratingIdParamValidator = [param('id').isUUID().withMessage('Rating id is invalid')];

const createRatingValidator = [
  body('novelId').isUUID().withMessage('Novel id is invalid'),
  body('score').isInt({ min: 1, max: 5 }).withMessage('Score must be from 1 to 5'),
];

const updateRatingValidator = [
  ...ratingIdParamValidator,
  body('score').isInt({ min: 1, max: 5 }).withMessage('Score must be from 1 to 5'),
];

module.exports = {
  ratingIdParamValidator,
  createRatingValidator,
  updateRatingValidator,
};

