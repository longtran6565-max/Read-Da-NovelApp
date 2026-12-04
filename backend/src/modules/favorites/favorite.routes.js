const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const favoriteController = require('./favorite.controller');
const { favoriteNovelParamValidator } = require('./favorite.validator');

const router = express.Router();

router.get('/', authenticate, favoriteController.getFavorites);
router.post(
  '/:novelId',
  authenticate,
  validate(favoriteNovelParamValidator),
  favoriteController.addFavorite,
);
router.delete(
  '/:novelId',
  authenticate,
  validate(favoriteNovelParamValidator),
  favoriteController.removeFavorite,
);

module.exports = router;

