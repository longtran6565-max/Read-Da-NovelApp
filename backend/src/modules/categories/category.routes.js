const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const allowRoles = require('../../common/middlewares/role.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const categoryController = require('./category.controller');
const {
  categoryIdParamValidator,
  createCategoryValidator,
  updateCategoryValidator,
} = require('./category.validator');

const router = express.Router();

router.get('/', categoryController.listCategories);
router.get('/:id', validate(categoryIdParamValidator), categoryController.getCategoryById);
router.post(
  '/',
  authenticate,
  allowRoles('ADMIN'),
  validate(createCategoryValidator),
  categoryController.createCategory,
);
router.put(
  '/:id',
  authenticate,
  allowRoles('ADMIN'),
  validate(updateCategoryValidator),
  categoryController.updateCategory,
);
router.delete(
  '/:id',
  authenticate,
  allowRoles('ADMIN'),
  validate(categoryIdParamValidator),
  categoryController.deleteCategory,
);

module.exports = router;

