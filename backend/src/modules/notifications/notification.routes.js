const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const notificationController = require('./notification.controller');
const { notificationIdParamValidator } = require('./notification.validator');

const router = express.Router();

router.get('/', authenticate, notificationController.getNotifications);
router.put('/read-all', authenticate, notificationController.markAllRead);
router.put(
  '/:id/read',
  authenticate,
  validate(notificationIdParamValidator),
  notificationController.markRead,
);

module.exports = router;
