const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const ratingService = require('./rating.service');

const listByNovel = asyncHandler(async (req, res) => {
  const data = await ratingService.listByNovel(req.params.novelId);
  return sendSuccess(res, {
    message: 'Ratings loaded',
    data,
  });
});

const createRating = asyncHandler(async (req, res) => {
  const data = await ratingService.createRating(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Rating created',
    data,
  });
});

const updateRating = asyncHandler(async (req, res) => {
  const data = await ratingService.updateRating(req.params.id, req.user.id, req.user.role, req.body);
  return sendSuccess(res, {
    message: 'Rating updated',
    data,
  });
});

const deleteRating = asyncHandler(async (req, res) => {
  await ratingService.deleteRating(req.params.id, req.user.id, req.user.role);
  return sendSuccess(res, {
    message: 'Rating deleted',
    data: {},
  });
});

module.exports = {
  listByNovel,
  createRating,
  updateRating,
  deleteRating,
};

