BEGIN TRY

BEGIN TRAN;

-- CreateTable
CREATE TABLE [dbo].[User] (
    [id] NVARCHAR(1000) NOT NULL,
    [fullName] NVARCHAR(1000) NOT NULL,
    [email] NVARCHAR(1000) NOT NULL,
    [password] NVARCHAR(1000) NOT NULL,
    [avatar] NVARCHAR(1000),
    [role] NVARCHAR(1000) NOT NULL CONSTRAINT [User_role_df] DEFAULT 'USER',
    [status] NVARCHAR(1000) NOT NULL CONSTRAINT [User_status_df] DEFAULT 'ACTIVE',
    [refreshToken] NVARCHAR(1000),
    [passwordResetToken] NVARCHAR(1000),
    [passwordResetExpiresAt] DATETIME2,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [User_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [User_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [User_email_key] UNIQUE NONCLUSTERED ([email])
);

-- CreateTable
CREATE TABLE [dbo].[Novel] (
    [id] NVARCHAR(1000) NOT NULL,
    [title] NVARCHAR(1000) NOT NULL,
    [slug] NVARCHAR(1000) NOT NULL,
    [description] NVARCHAR(1000) NOT NULL,
    [coverImage] NVARCHAR(1000) NOT NULL,
    [author] NVARCHAR(1000) NOT NULL,
    [status] NVARCHAR(1000) NOT NULL CONSTRAINT [Novel_status_df] DEFAULT 'ONGOING',
    [viewCount] INT NOT NULL CONSTRAINT [Novel_viewCount_df] DEFAULT 0,
    [averageRating] FLOAT(53) NOT NULL CONSTRAINT [Novel_averageRating_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Novel_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Novel_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Novel_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[Category] (
    [id] NVARCHAR(1000) NOT NULL,
    [name] NVARCHAR(1000) NOT NULL,
    [slug] NVARCHAR(1000) NOT NULL,
    [description] NVARCHAR(1000) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Category_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Category_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Category_slug_key] UNIQUE NONCLUSTERED ([slug])
);

-- CreateTable
CREATE TABLE [dbo].[NovelCategory] (
    [id] NVARCHAR(1000) NOT NULL,
    [novelId] NVARCHAR(1000) NOT NULL,
    [categoryId] NVARCHAR(1000) NOT NULL,
    CONSTRAINT [NovelCategory_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [NovelCategory_novelId_categoryId_key] UNIQUE NONCLUSTERED ([novelId],[categoryId])
);

-- CreateTable
CREATE TABLE [dbo].[Chapter] (
    [id] NVARCHAR(1000) NOT NULL,
    [novelId] NVARCHAR(1000) NOT NULL,
    [title] NVARCHAR(1000) NOT NULL,
    [chapterNumber] INT NOT NULL,
    [content] NVARCHAR(1000) NOT NULL,
    [viewCount] INT NOT NULL CONSTRAINT [Chapter_viewCount_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Chapter_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Chapter_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Chapter_novelId_chapterNumber_key] UNIQUE NONCLUSTERED ([novelId],[chapterNumber])
);

-- CreateTable
CREATE TABLE [dbo].[Favorite] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [novelId] NVARCHAR(1000) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Favorite_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Favorite_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Favorite_userId_novelId_key] UNIQUE NONCLUSTERED ([userId],[novelId])
);

-- CreateTable
CREATE TABLE [dbo].[ReadingHistory] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [novelId] NVARCHAR(1000) NOT NULL,
    [chapterId] NVARCHAR(1000) NOT NULL,
    [lastReadPosition] INT NOT NULL CONSTRAINT [ReadingHistory_lastReadPosition_df] DEFAULT 0,
    [progressPercent] FLOAT(53) NOT NULL CONSTRAINT [ReadingHistory_progressPercent_df] DEFAULT 0,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [ReadingHistory_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [ReadingHistory_userId_novelId_key] UNIQUE NONCLUSTERED ([userId],[novelId])
);

-- CreateTable
CREATE TABLE [dbo].[Comment] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [novelId] NVARCHAR(1000) NOT NULL,
    [chapterId] NVARCHAR(1000),
    [parentId] NVARCHAR(1000),
    [content] NVARCHAR(1000) NOT NULL,
    [status] NVARCHAR(1000) NOT NULL CONSTRAINT [Comment_status_df] DEFAULT 'VISIBLE',
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Comment_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Comment_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Rating] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [novelId] NVARCHAR(1000) NOT NULL,
    [score] INT NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Rating_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Rating_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Rating_userId_novelId_key] UNIQUE NONCLUSTERED ([userId],[novelId])
);

-- CreateTable
CREATE TABLE [dbo].[Download] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [novelId] NVARCHAR(1000) NOT NULL,
    [chapterId] NVARCHAR(1000) NOT NULL,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Download_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Download_pkey] PRIMARY KEY CLUSTERED ([id]),
    CONSTRAINT [Download_userId_chapterId_key] UNIQUE NONCLUSTERED ([userId],[chapterId])
);

-- CreateTable
CREATE TABLE [dbo].[Report] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [novelId] NVARCHAR(1000) NOT NULL,
    [chapterId] NVARCHAR(1000),
    [reason] NVARCHAR(1000) NOT NULL,
    [description] NVARCHAR(1000),
    [status] NVARCHAR(1000) NOT NULL CONSTRAINT [Report_status_df] DEFAULT 'PENDING',
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Report_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    [updatedAt] DATETIME2 NOT NULL,
    CONSTRAINT [Report_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- CreateTable
CREATE TABLE [dbo].[Notification] (
    [id] NVARCHAR(1000) NOT NULL,
    [userId] NVARCHAR(1000) NOT NULL,
    [title] NVARCHAR(1000) NOT NULL,
    [message] NVARCHAR(1000) NOT NULL,
    [isRead] BIT NOT NULL CONSTRAINT [Notification_isRead_df] DEFAULT 0,
    [createdAt] DATETIME2 NOT NULL CONSTRAINT [Notification_createdAt_df] DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT [Notification_pkey] PRIMARY KEY CLUSTERED ([id])
);

-- AddForeignKey
ALTER TABLE [dbo].[NovelCategory] ADD CONSTRAINT [NovelCategory_novelId_fkey] FOREIGN KEY ([novelId]) REFERENCES [dbo].[Novel]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[NovelCategory] ADD CONSTRAINT [NovelCategory_categoryId_fkey] FOREIGN KEY ([categoryId]) REFERENCES [dbo].[Category]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Chapter] ADD CONSTRAINT [Chapter_novelId_fkey] FOREIGN KEY ([novelId]) REFERENCES [dbo].[Novel]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Favorite] ADD CONSTRAINT [Favorite_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Favorite] ADD CONSTRAINT [Favorite_novelId_fkey] FOREIGN KEY ([novelId]) REFERENCES [dbo].[Novel]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ReadingHistory] ADD CONSTRAINT [ReadingHistory_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ReadingHistory] ADD CONSTRAINT [ReadingHistory_novelId_fkey] FOREIGN KEY ([novelId]) REFERENCES [dbo].[Novel]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[ReadingHistory] ADD CONSTRAINT [ReadingHistory_chapterId_fkey] FOREIGN KEY ([chapterId]) REFERENCES [dbo].[Chapter]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Comment] ADD CONSTRAINT [Comment_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Comment] ADD CONSTRAINT [Comment_novelId_fkey] FOREIGN KEY ([novelId]) REFERENCES [dbo].[Novel]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Comment] ADD CONSTRAINT [Comment_chapterId_fkey] FOREIGN KEY ([chapterId]) REFERENCES [dbo].[Chapter]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Comment] ADD CONSTRAINT [Comment_parentId_fkey] FOREIGN KEY ([parentId]) REFERENCES [dbo].[Comment]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Rating] ADD CONSTRAINT [Rating_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Rating] ADD CONSTRAINT [Rating_novelId_fkey] FOREIGN KEY ([novelId]) REFERENCES [dbo].[Novel]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Download] ADD CONSTRAINT [Download_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Download] ADD CONSTRAINT [Download_novelId_fkey] FOREIGN KEY ([novelId]) REFERENCES [dbo].[Novel]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Download] ADD CONSTRAINT [Download_chapterId_fkey] FOREIGN KEY ([chapterId]) REFERENCES [dbo].[Chapter]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Report] ADD CONSTRAINT [Report_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Report] ADD CONSTRAINT [Report_novelId_fkey] FOREIGN KEY ([novelId]) REFERENCES [dbo].[Novel]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE [dbo].[Report] ADD CONSTRAINT [Report_chapterId_fkey] FOREIGN KEY ([chapterId]) REFERENCES [dbo].[Chapter]([id]) ON DELETE NO ACTION ON UPDATE NO ACTION;

-- AddForeignKey
ALTER TABLE [dbo].[Notification] ADD CONSTRAINT [Notification_userId_fkey] FOREIGN KEY ([userId]) REFERENCES [dbo].[User]([id]) ON DELETE CASCADE ON UPDATE CASCADE;

COMMIT TRAN;

END TRY
BEGIN CATCH

IF @@TRANCOUNT > 0
BEGIN
    ROLLBACK TRAN;
END;
THROW

END CATCH
