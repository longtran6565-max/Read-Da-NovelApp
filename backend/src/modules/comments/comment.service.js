const prisma = require('../../prisma/prisma.service');
const { createError } = require('../../common/utils/appError');

const buildCommentTree = (comments) => {
  const mapped = comments.map((comment) => ({
    ...comment,
    replies: [],
  }));
  const commentMap = new Map(mapped.map((comment) => [comment.id, comment]));
  const roots = [];

  mapped.forEach((comment) => {
    if (!comment.parentId) {
      roots.push(comment);
      return;
    }

    const parent = commentMap.get(comment.parentId);
    if (!parent) {
      roots.push(comment);
      return;
    }

    parent.replies.push(comment);
  });

  return roots;
};

const listByNovel = async (novelId) => {
  const comments = await prisma.comment.findMany({
    where: {
      novelId,
      status: 'VISIBLE',
    },
    orderBy: {
      createdAt: 'asc',
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          avatar: true,
        },
      },
      chapter: {
        select: {
          id: true,
          title: true,
          chapterNumber: true,
        },
      },
    },
  });

  return buildCommentTree(comments);
};

const createComment = async (userId, payload) => {
  return prisma.comment.create({
    data: {
      userId,
      novelId: payload.novelId,
      chapterId: payload.chapterId || null,
      parentId: payload.parentId || null,
      content: payload.content,
    },
    include: {
      user: {
        select: {
          id: true,
          fullName: true,
          avatar: true,
        },
      },
    },
  });
};

const updateComment = async (id, userId, role, payload) => {
  const comment = await prisma.comment.findUnique({
    where: {
      id,
    },
    select: {
      id: true,
      userId: true,
    },
  });

  if (!comment) {
    throw createError(404, 'Comment not found');
  }

  if (comment.userId !== userId && role !== 'ADMIN') {
    throw createError(403, 'You cannot edit this comment');
  }

  return prisma.comment.update({
    where: {
      id,
    },
    data: {
      content: payload.content,
    },
  });
};

const deleteComment = async (id, userId, role) => {
  const comment = await prisma.comment.findUnique({
    where: {
      id,
    },
    include: {
      replies: {
        select: {
          id: true,
        },
      },
    },
  });

  if (!comment) {
    throw createError(404, 'Comment not found');
  }

  if (comment.userId !== userId && role !== 'ADMIN') {
    throw createError(403, 'You cannot delete this comment');
  }

  if (comment.replies.length > 0) {
    return prisma.comment.update({
      where: {
        id,
      },
      data: {
        status: 'HIDDEN',
        content: 'Comment removed',
      },
    });
  }

  await prisma.comment.delete({
    where: {
      id,
    },
  });

  return null;
};

module.exports = {
  listByNovel,
  createComment,
  updateComment,
  deleteComment,
};
