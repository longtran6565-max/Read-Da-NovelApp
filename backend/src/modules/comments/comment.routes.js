const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const commentController = require('./comment.controller');
const {
  commentIdParamValidator,
  createCommentValidator,
  updateCommentValidator,
} = require('./comment.validator');

const router = express.Router();

router.post('/', authenticate, validate(createCommentValidator), commentController.createComment);
router.put('/:id', authenticate, validate(updateCommentValidator), commentController.updateComment);
router.delete(
  '/:id',
  authenticate,
  validate(commentIdParamValidator),
  commentController.deleteComment,
);

module.exports = router;

