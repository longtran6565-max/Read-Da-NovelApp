const { body, param } = require('express-validator');

const categoryIdParamValidator = [param('id').isUUID().withMessage('Category id is invalid')];

const createCategoryValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('description').trim().notEmpty().withMessage('Description is required'),
];

const updateCategoryValidator = [
  ...categoryIdParamValidator,
  body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
  body('description').optional().trim().notEmpty().withMessage('Description cannot be empty'),
];

module.exports = {
  categoryIdParamValidator,
  createCategoryValidator,
  updateCategoryValidator,
};

