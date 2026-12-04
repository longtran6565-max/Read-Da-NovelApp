const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const notificationService = require('./notification.service');

const getNotifications = asyncHandler(async (req, res) => {
  const data = await notificationService.getNotifications(req.user.id);
  return sendSuccess(res, {
    message: 'Notifications loaded',
    data,
  });
});

const markRead = asyncHandler(async (req, res) => {
  await notificationService.markRead(req.user.id, req.params.id);
  return sendSuccess(res, {
    message: 'Notification marked as read',
    data: {},
  });
});

const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllRead(req.user.id);
  return sendSuccess(res, {
    message: 'All notifications marked as read',
    data: {},
  });
});

module.exports = {
  getNotifications,
  markRead,
  markAllRead,
};

