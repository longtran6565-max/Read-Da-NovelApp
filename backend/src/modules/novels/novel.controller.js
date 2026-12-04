const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const novelService = require('./novel.service');

const listNovels = asyncHandler(async (req, res) => {
  const { items, pagination } = await novelService.listNovels(req.query);
  return sendSuccess(res, {
    message: 'Novels loaded',
    data: items,
    pagination,
  });
});

const listFeaturedNovels = asyncHandler(async (_req, res) => {
  const data = await novelService.listFeaturedNovels();
  return sendSuccess(res, {
    message: 'Featured novels loaded',
    data,
  });
});

const listLatestNovels = asyncHandler(async (_req, res) => {
  const data = await novelService.listLatestNovels();
  return sendSuccess(res, {
    message: 'Latest novels loaded',
    data,
  });
});

const listPopularNovels = asyncHandler(async (_req, res) => {
  const data = await novelService.listPopularNovels();
  return sendSuccess(res, {
    message: 'Popular novels loaded',
    data,
  });
});

const searchNovels = asyncHandler(async (req, res) => {
  const { items, pagination } = await novelService.searchNovels(req.query);
  return sendSuccess(res, {
    message: 'Search results loaded',
    data: items,
    pagination,
  });
});

const getNovelById = asyncHandler(async (req, res) => {
  const data = await novelService.getNovelById(req.params.id);
  return sendSuccess(res, {
    message: 'Novel detail loaded',
    data,
  });
});

const createNovel = asyncHandler(async (req, res) => {
  const data = await novelService.createNovel(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Novel created',
    data,
  });
});

const updateNovel = asyncHandler(async (req, res) => {
  const data = await novelService.updateNovel(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Novel updated',
    data,
  });
});

const deleteNovel = asyncHandler(async (req, res) => {
  await novelService.deleteNovel(req.params.id);
  return sendSuccess(res, {
    message: 'Novel deleted',
    data: {},
  });
});

module.exports = {
  listNovels,
  listFeaturedNovels,
  listLatestNovels,
  listPopularNovels,
  searchNovels,
  getNovelById,
  createNovel,
  updateNovel,
  deleteNovel,
};

