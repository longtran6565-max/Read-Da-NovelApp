const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const env = require('./config/env');
const loggerMiddleware = require('./common/middlewares/logger.middleware');
const sanitizeMiddleware = require('./common/middlewares/sanitize.middleware');
const { notFoundHandler, errorHandler } = require('./common/middlewares/error.middleware');
const { sendSuccess } = require('./common/utils/response');

const authRoutes = require('./modules/auth/auth.routes');
const userRoutes = require('./modules/users/user.routes');
const novelRoutes = require('./modules/novels/novel.routes');
const chapterRoutes = require('./modules/chapters/chapter.routes');
const categoryRoutes = require('./modules/categories/category.routes');
const favoriteRoutes = require('./modules/favorites/favorite.routes');
const historyRoutes = require('./modules/histories/history.routes');
const commentRoutes = require('./modules/comments/comment.routes');
const ratingRoutes = require('./modules/ratings/rating.routes');
const downloadRoutes = require('./modules/downloads/download.routes');
const reportRoutes = require('./modules/reports/report.routes');
const notificationRoutes = require('./modules/notifications/notification.routes');

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((item) => item.trim()),
    credentials: true,
  }),
);
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(loggerMiddleware);
app.use(sanitizeMiddleware);

app.get('/api/health', (_req, res) => {
  return sendSuccess(res, {
    message: 'Backend is healthy',
    data: {
      environment: env.NODE_ENV,
    },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/novels', novelRoutes);
app.use('/api/chapters', chapterRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/histories', historyRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/downloads', downloadRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

