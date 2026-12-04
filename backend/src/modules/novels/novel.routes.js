const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const allowRoles = require('../../common/middlewares/role.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const novelController = require('./novel.controller');
const chapterController = require('../chapters/chapter.controller');
const commentController = require('../comments/comment.controller');
const ratingController = require('../ratings/rating.controller');
const {
  listNovelValidator,
  novelIdParamValidator,
  novelIdRouteValidator,
  createNovelValidator,
  updateNovelValidator,
} = require('./novel.validator');

const router = express.Router();

router.get('/', validate(listNovelValidator), novelController.listNovels);
router.get('/featured', novelController.listFeaturedNovels);
router.get('/latest', novelController.listLatestNovels);
router.get('/popular', novelController.listPopularNovels);
router.get('/search', validate(listNovelValidator), novelController.searchNovels);
router.get('/:novelId/chapters', validate(novelIdRouteValidator), chapterController.listByNovel);
router.get('/:novelId/comments', validate(novelIdRouteValidator), commentController.listByNovel);
router.get('/:novelId/ratings', validate(novelIdRouteValidator), ratingController.listByNovel);
router.get('/:id', validate(novelIdParamValidator), novelController.getNovelById);
router.post(
  '/',
  authenticate,
  allowRoles('ADMIN'),
  validate(createNovelValidator),
  novelController.createNovel,
);
router.put(
  '/:id',
  authenticate,
  allowRoles('ADMIN'),
  validate(updateNovelValidator),
  novelController.updateNovel,
);
router.delete(
  '/:id',
  authenticate,
  allowRoles('ADMIN'),
  validate(novelIdParamValidator),
  novelController.deleteNovel,
);

module.exports = router;
