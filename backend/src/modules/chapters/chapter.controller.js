const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const chapterService = require('./chapter.service');

const listByNovel = asyncHandler(async (req, res) => {
  const data = await chapterService.listByNovel(req.params.novelId);
  return sendSuccess(res, {
    message: 'Chapter list loaded',
    data,
  });
});

const getById = asyncHandler(async (req, res) => {
  const data = await chapterService.getById(req.params.id, req.user ? req.user.id : null);
  return sendSuccess(res, {
    message: 'Chapter detail loaded',
    data,
  });
});

const createChapter = asyncHandler(async (req, res) => {
  const data = await chapterService.createChapter(req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Chapter created',
    data,
  });
});

const updateChapter = asyncHandler(async (req, res) => {
  const data = await chapterService.updateChapter(req.params.id, req.body);
  return sendSuccess(res, {
    message: 'Chapter updated',
    data,
  });
});

const deleteChapter = asyncHandler(async (req, res) => {
  await chapterService.deleteChapter(req.params.id);
  return sendSuccess(res, {
    message: 'Chapter deleted',
    data: {},
  });
});

module.exports = {
  listByNovel,
  getById,
  createChapter,
  updateChapter,
  deleteChapter,
};

