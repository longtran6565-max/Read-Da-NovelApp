const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const ratingController = require('./rating.controller');
const {
  ratingIdParamValidator,
  createRatingValidator,
  updateRatingValidator,
} = require('./rating.validator');

const router = express.Router();

router.post('/', authenticate, validate(createRatingValidator), ratingController.createRating);
router.put('/:id', authenticate, validate(updateRatingValidator), ratingController.updateRating);
router.delete('/:id', authenticate, validate(ratingIdParamValidator), ratingController.deleteRating);

module.exports = router;

