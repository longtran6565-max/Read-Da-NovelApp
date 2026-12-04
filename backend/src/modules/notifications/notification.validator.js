const { param } = require('express-validator');

const notificationIdParamValidator = [
  param('id').isUUID().withMessage('Notification id is invalid'),
];

module.exports = {
  notificationIdParamValidator,
};

