const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const categoryService = require('./category.service');

const listCategories = asyncHandler(async (_req, res) => {
  const data = await categoryService.listCategories();
  return sendSuccess(res, {
    message: 'Categories loaded',
    data,
  });
});

const getCategoryById = asyncHandler(async (req, res) => {
  const data = await categoryService.getCategoryById(req.params.id);
  return sendSuccess(res, {
    message: 'Category loaded',
    data,
  });
});

const createCategory = asyncHandler(async (req, res) => {
  const data = await categoryService.createCategory(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Category created',
    data,
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const data = await categoryService.updateCategory(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Category updated',
    data,
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id);
  return sendSuccess(res, {
    message: 'Category deleted',
    data: {},
  });
});

module.exports = {
  listCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
};

