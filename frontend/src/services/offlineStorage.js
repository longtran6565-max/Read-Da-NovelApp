import AsyncStorage from '@react-native-async-storage/async-storage';

const DOWNLOAD_INDEX_KEY = 'NOVEL_READER_DOWNLOAD_INDEX';
const LOCAL_READING_PROGRESS_KEY = 'NOVEL_READER_LOCAL_PROGRESS';

const buildDownloadKey = (chapterId) => `NOVEL_READER_CHAPTER_${chapterId}`;

export const saveDownloadedChapter = async (chapterPayload) => {
  const downloads = await getDownloadedChapters();
  const nextDownloads = downloads.filter((item) => item.chapterId !== chapterPayload.chapterId);
  nextDownloads.unshift({
    ...chapterPayload,
    savedAt: new Date().toISOString(),
  });

  await AsyncStorage.setItem(buildDownloadKey(chapterPayload.chapterId), JSON.stringify(chapterPayload));
  await AsyncStorage.setItem(DOWNLOAD_INDEX_KEY, JSON.stringify(nextDownloads));
  return chapterPayload;
};

export const getDownloadedChapter = async (chapterId) => {
  const chapterString = await AsyncStorage.getItem(buildDownloadKey(chapterId));
  return chapterString ? JSON.parse(chapterString) : null;
};

export const getDownloadedChapters = async () => {
  const downloadsString = await AsyncStorage.getItem(DOWNLOAD_INDEX_KEY);
  return downloadsString ? JSON.parse(downloadsString) : [];
};

export const removeDownloadedChapter = async (chapterId) => {
  const downloads = await getDownloadedChapters();
  const nextDownloads = downloads.filter((item) => item.chapterId !== chapterId);
  await AsyncStorage.removeItem(buildDownloadKey(chapterId));
  await AsyncStorage.setItem(DOWNLOAD_INDEX_KEY, JSON.stringify(nextDownloads));
};

export const clearDownloadedChapters = async () => {
  const downloads = await getDownloadedChapters();

  for (const item of downloads) {
    await AsyncStorage.removeItem(buildDownloadKey(item.chapterId));
  }

  await AsyncStorage.removeItem(DOWNLOAD_INDEX_KEY);
};

export const saveLocalReadingProgress = async (payload) => {
  const progressItems = await getLocalReadingProgress();
  const nextItems = progressItems.filter((item) => item.novelId !== payload.novelId);
  nextItems.unshift({
    ...payload,
    updatedAt: new Date().toISOString(),
  });

  await AsyncStorage.setItem(LOCAL_READING_PROGRESS_KEY, JSON.stringify(nextItems));
};

export const getLocalReadingProgress = async () => {
  const progressString = await AsyncStorage.getItem(LOCAL_READING_PROGRESS_KEY);
  return progressString ? JSON.parse(progressString) : [];
};

export const clearLocalReadingProgress = async () => {
  await AsyncStorage.removeItem(LOCAL_READING_PROGRESS_KEY);
};

export const clearAllLocalReaderData = async () => {
  await clearDownloadedChapters();
  await clearLocalReadingProgress();
};

