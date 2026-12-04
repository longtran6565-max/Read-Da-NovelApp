const express = require('express');

const { authenticate } = require('../../common/middlewares/auth.middleware');
const allowRoles = require('../../common/middlewares/role.middleware');
const validate = require('../../common/middlewares/validate.middleware');
const reportController = require('./report.controller');
const {
  createReportValidator,
  listReportsValidator,
  updateReportStatusValidator,
} = require('./report.validator');

const router = express.Router();

router.post('/', authenticate, validate(createReportValidator), reportController.createReport);
router.get(
  '/',
  authenticate,
  allowRoles('ADMIN'),
  validate(listReportsValidator),
  reportController.listReports,
);
router.put(
  '/:id/status',
  authenticate,
  allowRoles('ADMIN'),
  validate(updateReportStatusValidator),
  reportController.updateReportStatus,
);

module.exports = router;

