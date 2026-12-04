const express = require('express');

const { authenticate, optionalAuth } = require('../../common/middlewares/auth.middleware');
const allowRoles = require('../../common/middlewares/role.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const chapterController = require('./chapter.controller');
const {
  chapterIdParamValidator,
  createChapterValidator,
  updateChapterValidator,
} = require('./chapter.validator');

const router = express.Router();

router.get('/:id', optionalAuth, validate(chapterIdParamValidator), chapterController.getById);
router.post(
  '/',
  authenticate,
  allowRoles('ADMIN'),
  validate(createChapterValidator),
  chapterController.createChapter,
);
router.put(
  '/:id',
  authenticate,
  allowRoles('ADMIN'),
  validate(updateChapterValidator),
  chapterController.updateChapter,
);
router.delete(
  '/:id',
  authenticate,
  allowRoles('ADMIN'),
  validate(chapterIdParamValidator),
  chapterController.deleteChapter,
);

module.exports = router;

