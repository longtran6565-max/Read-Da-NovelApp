const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const favoriteService = require('./favorite.service');

const getFavorites = asyncHandler(async (req, res) => {
  const data = await favoriteService.getFavorites(req.user.id);
  return sendSuccess(res, {
    message: 'Favorites loaded',
    data,
  });
});

const addFavorite = asyncHandler(async (req, res) => {
  const data = await favoriteService.addFavorite(req.user.id, req.params.novelId);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Favorite added',
    data,
  });
});

const removeFavorite = asyncHandler(async (req, res) => {
  await favoriteService.removeFavorite(req.user.id, req.params.novelId);
  return sendSuccess(res, {
    message: 'Favorite removed',
    data: {},
  });
});

module.exports = {
  getFavorites,
  addFavorite,
  removeFavorite,
};

