const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const historyService = require('./history.service');

const getHistories = asyncHandler(async (req, res) => {
  const data = await historyService.getHistories(req.user.id);
  return sendSuccess(res, {
    message: 'Reading histories loaded',
    data,
  });
});

const saveHistory = asyncHandler(async (req, res) => {
  const data = await historyService.saveHistory(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Reading history saved',
    data,
  });
});

const deleteHistory = asyncHandler(async (req, res) => {
  await historyService.deleteHistory(req.user.id, req.params.id);
  return sendSuccess(res, {
    message: 'Reading history removed',
    data: {},
  });
});

const clearHistories = asyncHandler(async (req, res) => {
  await historyService.clearHistories(req.user.id);
  return sendSuccess(res, {
    message: 'Reading histories cleared',
    data: {},
  });
});

module.exports = {
  getHistories,
  saveHistory,
  deleteHistory,
  clearHistories,
};

