const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const reportService = require('./report.service');

const createReport = asyncHandler(async (req, res) => {
  const data = await reportService.createReport(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Report submitted',
    data,
  });
});

const listReports = asyncHandler(async (req, res) => {
  const { items, pagination } = await reportService.listReports(req.query);
  return sendSuccess(res, {
    message: 'Reports loaded',
    data: items,
    pagination,
  });
});

const updateReportStatus = asyncHandler(async (req, res) => {
  const data = await reportService.updateReportStatus(req.params.id, req.body.status);
  return sendSuccess(res, {
    message: 'Report status updated',
    data,
  });
});

module.exports = {
  createReport,
  listReports,
  updateReportStatus,
};

