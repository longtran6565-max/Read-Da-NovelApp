const prisma = require('../../prisma/prisma.service');
const { getPaginationParams, buildPagination } = require('../../common/utils/pagination');

const createReport = async (userId, payload) => {
  return prisma.report.create({
    data: {
      userId,
      novelId: payload.novelId,
      chapterId: payload.chapterId || null,
      reason: payload.reason,
      description: payload.description || null,
    },
  });
};

const listReports = async (query) => {
  const { page, limit, skip } = getPaginationParams(query);
  const where = {};

  if (query.status) {
    where.status = query.status;
  }

  const [items, total] = await Promise.all([
    prisma.report.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            id: true,
            fullName: true,
            email: true,
          },
        },
        novel: {
          select: {
            id: true,
            title: true,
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
    }),
    prisma.report.count({ where }),
  ]);

  return {
    items,
    pagination: buildPagination({ page, limit, total }),
  };
};

const updateReportStatus = async (id, status) => {
  return prisma.report.update({
    where: {
      id,
    },
    data: {
      status,
    },
  });
};

module.exports = {
  createReport,
  listReports,
  updateReportStatus,
};

