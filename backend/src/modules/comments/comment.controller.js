const asyncHandler = require('../../common/utils/asyncHandler');
const { sendSuccess } = require('../../common/utils/response');
const commentService = require('./comment.service');

const listByNovel = asyncHandler(async (req, res) => {
  const data = await commentService.listByNovel(req.params.novelId);
  return sendSuccess(res, {
    message: 'Comments loaded',
    data,
  });
});

const createComment = asyncHandler(async (req, res) => {
  const data = await commentService.createComment(req.user.id, req.body);
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Comment created',
    data,
  });
});

const updateComment = asyncHandler(async (req, res) => {
  const data = await commentService.updateComment(
    req.params.id,
    req.user.id,
    req.user.role,
    req.body,
  );
  return sendSuccess(res, {
    message: 'Comment updated',
    data,
  });
});

const deleteComment = asyncHandler(async (req, res) => {
  await commentService.deleteComment(req.params.id, req.user.id, req.user.role);
  return sendSuccess(res, {
    message: 'Comment deleted',
    data: {},
  });
});

module.exports = {
  listByNovel,
  createComment,
  updateComment,
  deleteComment,
};

