/* eslint-disable no-console */
const bcrypt = require('bcrypt');
const { PrismaClient } = require('@prisma/client');

const slugify = require('../src/common/utils/slugify');

const prisma = new PrismaClient();

const categorySeeds = [
  'Huyền huyễn',
  'Tiên hiệp',
  'Kiếm hiệp',
  'Đô thị',
  'Ngôn tình',
  'Khoa học viễn tưởng',
  'Trinh thám',
  'Lịch sử',
  'Hệ thống',
  'Xuyên không',
];

const authorSeeds = [
  'Bạch Dạ',
  'Lam Phong',
  'Mộc Trà',
  'Khương Vân',
  'An Nhiên',
  'Tư Thành',
  'Nhật Minh',
  'Hạ Vy',
];

const statusSeeds = ['ONGOING', 'COMPLETED', 'PAUSED'];

const buildChapterContent = (novelTitle, chapterNumber) => {
  return [
    `Chương ${chapterNumber} của ${novelTitle}`,
    'Nhân vật chính bước vào một ngày mới với nhiều biến động đang chờ phía trước.',
    'Nhịp truyện giữ tốc độ vừa phải để người đọc dễ theo dõi và phù hợp với app demo.',
    'Đây là dữ liệu seed phục vụ quá trình kiểm thử luồng đọc online và offline.',
  ].join('\n\n');
};

const clearDatabase = async () => {
  await prisma.notification.deleteMany();
  await prisma.report.deleteMany();
  await prisma.download.deleteMany();
  await prisma.rating.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.readingHistory.deleteMany();
  await prisma.favorite.deleteMany();
  await prisma.chapter.deleteMany();
  await prisma.novelCategory.deleteMany();
  await prisma.category.deleteMany();
  await prisma.novel.deleteMany();
  await prisma.user.deleteMany();
};

const seed = async () => {
  await clearDatabase();

  const passwordHashAdmin = await bcrypt.hash('Admin@123', 10);
  const passwordHashUser = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.create({
    data: {
      fullName: 'System Admin',
      email: 'admin@novelapp.com',
      password: passwordHashAdmin,
      role: 'ADMIN',
      avatar: 'https://picsum.photos/seed/admin-avatar/200/200',
    },
  });

  const users = [];
  for (let index = 0; index < 5; index += 1) {
    const isPrimaryUser = index === 0;
    const email = isPrimaryUser ? 'user@novelapp.com' : `reader${index + 1}@novelapp.com`;
    const fullName = isPrimaryUser ? 'Default User' : `Reader ${index + 1}`;

    const user = await prisma.user.create({
      data: {
        fullName,
        email,
        password: passwordHashUser,
        avatar: `https://picsum.photos/seed/user-${index + 1}/200/200`,
      },
    });

    users.push(user);
  }

  const categories = [];
  for (const categoryName of categorySeeds) {
    const category = await prisma.category.create({
      data: {
        name: categoryName,
        slug: slugify(categoryName),
        description: `Danh mục ${categoryName} dành cho người đọc thích khám phá thể loại này.`,
      },
    });

    categories.push(category);
  }

  const novels = [];
  for (let index = 0; index < 20; index += 1) {
    const title = `Hành Trình Đọc Truyện ${index + 1}`;
    const novel = await prisma.novel.create({
      data: {
        title,
        slug: slugify(`${title}-${index + 1}`),
        description: `Tiểu thuyết mẫu số ${index + 1} dùng cho dự án đọc truyện online và offline.`,
        coverImage: `https://picsum.photos/seed/novel-cover-${index + 1}/600/900`,
        author: authorSeeds[index % authorSeeds.length],
        status: statusSeeds[index % statusSeeds.length],
        viewCount: 1200 + index * 135,
        averageRating: 0,
      },
    });

    const categoryIds = [
      categories[index % categories.length].id,
      categories[(index + 3) % categories.length].id,
    ];

    for (const categoryId of categoryIds) {
      await prisma.novelCategory.create({
        data: {
          novelId: novel.id,
          categoryId,
        },
      });
    }

    const chapterCount = 5 + (index % 6);
    const chapters = [];
    for (let chapterNumber = 1; chapterNumber <= chapterCount; chapterNumber += 1) {
      const chapter = await prisma.chapter.create({
        data: {
          novelId: novel.id,
          title: `Chương ${chapterNumber}: Bước ngoặt ${chapterNumber}`,
          chapterNumber,
          content: buildChapterContent(title, chapterNumber),
          viewCount: 200 + chapterNumber * 15,
        },
      });

      chapters.push(chapter);
    }

    novels.push({
      ...novel,
      chapters,
    });
  }

  for (let index = 0; index < users.length; index += 1) {
    const user = users[index];
    const favoriteNovel = novels[index];
    const historyNovel = novels[index + 1];
    const commentNovel = novels[index + 2];
    const ratingNovel = novels[index + 3];
    const downloadNovel = novels[index + 4];

    await prisma.favorite.create({
      data: {
        userId: user.id,
        novelId: favoriteNovel.id,
      },
    });

    await prisma.readingHistory.create({
      data: {
        userId: user.id,
        novelId: historyNovel.id,
        chapterId: historyNovel.chapters[1].id,
        lastReadPosition: 340,
        progressPercent: 45,
      },
    });

    const comment = await prisma.comment.create({
      data: {
        userId: user.id,
        novelId: commentNovel.id,
        chapterId: commentNovel.chapters[0].id,
        content: `Bình luận mẫu của ${user.fullName} về truyện ${commentNovel.title}.`,
      },
    });

    await prisma.comment.create({
      data: {
        userId: admin.id,
        novelId: commentNovel.id,
        chapterId: commentNovel.chapters[0].id,
        parentId: comment.id,
        content: 'Cảm ơn bạn đã đọc và góp ý.',
      },
    });

    const score = 3 + (index % 3);
    await prisma.rating.create({
      data: {
        userId: user.id,
        novelId: ratingNovel.id,
        score,
      },
    });

    await prisma.novel.update({
      where: {
        id: ratingNovel.id,
      },
      data: {
        averageRating: score,
      },
    });

    await prisma.download.create({
      data: {
        userId: user.id,
        novelId: downloadNovel.id,
        chapterId: downloadNovel.chapters[2].id,
      },
    });

    await prisma.report.create({
      data: {
        userId: user.id,
        novelId: commentNovel.id,
        chapterId: commentNovel.chapters[0].id,
        reason: 'Nội dung cần rà soát',
        description: 'Dữ liệu seed tạo một báo cáo mẫu cho màn hình quản lý.',
      },
    });

    await prisma.notification.create({
      data: {
        userId: user.id,
        title: 'Chương mới đã cập nhật',
        message: `${favoriteNovel.title} vừa có thêm chương mới để tiếp tục đọc.`,
      },
    });
  }

  await prisma.notification.create({
    data: {
      userId: admin.id,
      title: 'Seed dữ liệu hoàn tất',
      message: 'Tập dữ liệu mẫu cho Read-Da-NovelApp đã được tạo thành công.',
    },
  });
};

seed()
  .then(async () => {
    console.info('Seed completed successfully');
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error('Seed failed', error);
    await prisma.$disconnect();
    process.exit(1);
  });
