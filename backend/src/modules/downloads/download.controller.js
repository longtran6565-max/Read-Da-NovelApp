const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const downloadService = require('./download.service');

const getDownloads = asyncHandler(async (req, res) => {
  const data = await downloadService.getDownloads(req.user.id);
  return sendSuccess(res, {
    message: 'Downloads loaded',
    data,
  });
});

const createDownload = asyncHandler(async (req, res) => {
  const data = await downloadService.createDownload(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Download tracked',
    data,
  });
});

const deleteDownload = asyncHandler(async (req, res) => {
  await downloadService.deleteDownload(req.user.id, req.params.id);
  return sendSuccess(res, {
    message: 'Download removed',
    data: {},
  });
});

module.exports = {
  getDownloads,
  createDownload,
  deleteDownload,
};

