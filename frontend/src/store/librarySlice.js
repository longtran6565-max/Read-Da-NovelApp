import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import chapterApi from '../api/chapterApi';
import downloadApi from '../api/downloadApi';
import favoriteApi from '../api/favoriteApi';
import historyApi from '../api/historyApi';
import { getLibraryCache } from '../services/libraryStorage';
import {
  clearDownloadedChapters,
  getDownloadedChapters,
  removeDownloadedChapter,
  saveDownloadedChapter,
} from '../services/offlineStorage';
import { loginUser, logoutUser, registerUser } from './authSlice';

const buildFavoriteNovelMap = (items) =>
  items.reduce((accumulator, item) => {
    accumulator[item.novelId] = true;
    return accumulator;
  }, {});

const buildDownloadChapterMap = (items) =>
  items.reduce((accumulator, item) => {
    accumulator[item.chapterId] = true;
    return accumulator;
  }, {});

const buildRemoteDownloadMap = (items) =>
  items.reduce((accumulator, item) => {
    accumulator[item.chapterId] = item.id;
    return accumulator;
  }, {});

const getActionErrorMessage = (action, fallback) => action.payload || action.error?.message || fallback;

const createFavoriteState = (items = []) => ({
  items,
  novelIdMap: buildFavoriteNovelMap(items),
  pendingNovelIds: {},
  status: 'idle',
  error: '',
});

const createHistoryState = (items = []) => ({
  items,
  status: 'idle',
  error: '',
});

const createDownloadState = (items = [], remoteMap = {}) => ({
  items,
  chapterIdMap: buildDownloadChapterMap(items),
  remoteMap,
  pendingChapterIds: {},
  status: 'idle',
  error: '',
});

const initialState = {
  isHydrated: false,
  favorites: createFavoriteState(),
  histories: createHistoryState(),
  downloads: createDownloadState(),
};

const buildOfflineDownloadPayload = async ({ chapter, novelId, novelTitle }) => {
  const chapterId = chapter.id || chapter.chapterId;
  const resolvedNovelId = chapter.novelId || novelId;
  const resolvedNovelTitle = chapter.novel?.title || chapter.novelTitle || novelTitle;
  let content = chapter.content;
  let chapterNumber = chapter.chapterNumber;
  let chapterTitle = chapter.title || chapter.chapterTitle;

  if (!content) {
    const response = await chapterApi.getChapterDetail(chapterId);
    const detail = response.data.data;
    content = detail.content;
    chapterNumber = detail.chapterNumber;
    chapterTitle = detail.title;
  }

  return {
    novelId: resolvedNovelId,
    novelTitle: resolvedNovelTitle,
    chapterId,
    chapterTitle,
    chapterNumber,
    content,
  };
};

const persistableFavoriteItem = (favorite, fallbackNovel) => {
  if (!fallbackNovel) {
    return null;
  }

  return {
    ...favorite,
    novelId: favorite.novelId || fallbackNovel.id,
    novel: fallbackNovel,
  };
};

export const buildPersistedLibraryState = (state) => {
  if (!state.isHydrated) {
    return null;
  }

  return {
    favorites: state.favorites.items,
    histories: state.histories.items,
  };
};

export const hydrateLibraryCache = createAsyncThunk('library/hydrateCache', async () => {
  const [cache, downloads] = await Promise.all([getLibraryCache(), getDownloadedChapters()]);

  return {
    favorites: cache?.favorites || [],
    histories: cache?.histories || [],
    downloads,
  };
});

export const fetchFavorites = createAsyncThunk('library/fetchFavorites', async (_, { rejectWithValue }) => {
  try {
    const response = await favoriteApi.getFavorites();
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Khong the tai danh sach yeu thich');
  }
});

export const toggleFavorite = createAsyncThunk(
  'library/toggleFavorite',
  async ({ novelId, novel = null }, { getState, rejectWithValue }) => {
    const isFavorite = Boolean(getState().library.favorites.novelIdMap[novelId]);

    try {
      if (isFavorite) {
        await favoriteApi.removeFavorite(novelId);
        return {
          mode: 'removed',
          novelId,
        };
      }

      const response = await favoriteApi.addFavorite(novelId);

      return {
        mode: 'added',
        novelId,
        favorite: persistableFavoriteItem(response.data.data, novel),
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Khong the cap nhat yeu thich');
    }
  },
);

export const fetchHistories = createAsyncThunk('library/fetchHistories', async (_, { rejectWithValue }) => {
  try {
    const response = await historyApi.getHistories();
    return response.data.data;
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Khong the tai lich su doc');
  }
});

export const clearHistories = createAsyncThunk('library/clearHistories', async (_, { rejectWithValue }) => {
  try {
    await historyApi.clearHistories();
    return [];
  } catch (error) {
    return rejectWithValue(error.response?.data?.message || 'Khong the xoa lich su');
  }
});

export const fetchDownloads = createAsyncThunk('library/fetchDownloads', async () => {
  const localDownloads = await getDownloadedChapters();

  try {
    const response = await downloadApi.getDownloads();
    return {
      items: localDownloads,
      remoteMap: buildRemoteDownloadMap(response.data.data),
      remoteCount: response.data.data.length,
    };
  } catch (_error) {
    return {
      items: localDownloads,
      remoteMap: {},
      remoteCount: null,
    };
  }
});

export const saveChapterOffline = createAsyncThunk(
  'library/saveChapterOffline',
  async (payload, { getState, rejectWithValue }) => {
    const chapterId = payload.chapter.id || payload.chapter.chapterId;

    if (getState().library.downloads.chapterIdMap[chapterId]) {
      return {
        mode: 'unchanged',
        chapterId,
      };
    }

    try {
      const offlinePayload = await buildOfflineDownloadPayload(payload);
      await saveDownloadedChapter(offlinePayload);

      const response = await downloadApi.createDownload({
        novelId: offlinePayload.novelId,
        chapterId: offlinePayload.chapterId,
      });

      return {
        mode: 'added',
        chapterId: offlinePayload.chapterId,
        item: {
          ...offlinePayload,
          savedAt: new Date().toISOString(),
        },
        remoteDownloadId: response.data.data?.id || null,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Khong the tai chuong');
    }
  },
);

export const toggleChapterDownload = createAsyncThunk(
  'library/toggleChapterDownload',
  async (payload, { getState, rejectWithValue }) => {
    const chapterId = payload.chapter.id || payload.chapter.chapterId;
    const remoteDownloadId = getState().library.downloads.remoteMap[chapterId];
    const isDownloaded = Boolean(getState().library.downloads.chapterIdMap[chapterId]);

    try {
      if (isDownloaded) {
        await removeDownloadedChapter(chapterId);

        if (remoteDownloadId) {
          await downloadApi.deleteDownload(remoteDownloadId);
        }

        return {
          mode: 'removed',
          chapterId,
        };
      }

      const offlinePayload = await buildOfflineDownloadPayload(payload);
      await saveDownloadedChapter(offlinePayload);

      const response = await downloadApi.createDownload({
        novelId: offlinePayload.novelId,
        chapterId: offlinePayload.chapterId,
      });

      return {
        mode: 'added',
        chapterId: offlinePayload.chapterId,
        item: {
          ...offlinePayload,
          savedAt: new Date().toISOString(),
        },
        remoteDownloadId: response.data.data?.id || null,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Khong the cap nhat offline');
    }
  },
);

export const removeOfflineChapter = createAsyncThunk(
  'library/removeOfflineChapter',
  async (chapterId, { getState, rejectWithValue }) => {
    try {
      await removeDownloadedChapter(chapterId);

      const remoteDownloadId = getState().library.downloads.remoteMap[chapterId];

      if (remoteDownloadId) {
        await downloadApi.deleteDownload(remoteDownloadId);
      }

      return {
        chapterId,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Khong the xoa du lieu offline');
    }
  },
);

export const clearOfflineDownloads = createAsyncThunk(
  'library/clearOfflineDownloads',
  async (_, { rejectWithValue }) => {
    try {
      await clearDownloadedChapters();
      return true;
    } catch (_error) {
      return rejectWithValue('Khong the xoa cache offline');
    }
  },
);

const librarySlice = createSlice({
  name: 'library',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateLibraryCache.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.favorites = {
          ...createFavoriteState(action.payload.favorites),
          status: action.payload.favorites.length ? 'succeeded' : 'idle',
        };
        state.histories = {
          ...createHistoryState(action.payload.histories),
          status: action.payload.histories.length ? 'succeeded' : 'idle',
        };
        state.downloads = {
          ...createDownloadState(action.payload.downloads),
          status: action.payload.downloads.length ? 'succeeded' : 'idle',
        };
      })
      .addCase(hydrateLibraryCache.rejected, (state) => {
        state.isHydrated = true;
      })
      .addCase(fetchFavorites.pending, (state) => {
        state.favorites.status = 'loading';
        state.favorites.error = '';
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.favorites = {
          ...createFavoriteState(action.payload),
          pendingNovelIds: state.favorites.pendingNovelIds,
          status: 'succeeded',
          error: '',
        };
      })
      .addCase(fetchFavorites.rejected, (state, action) => {
        state.isHydrated = true;
        state.favorites.status = 'failed';
        state.favorites.error = getActionErrorMessage(action, 'Khong the tai danh sach yeu thich');
      })
      .addCase(toggleFavorite.pending, (state, action) => {
        state.favorites.pendingNovelIds[action.meta.arg.novelId] = true;
        state.favorites.error = '';
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        delete state.favorites.pendingNovelIds[action.payload.novelId];
        state.favorites.status = 'succeeded';
        state.favorites.error = '';

        if (action.payload.mode === 'removed') {
          state.favorites.items = state.favorites.items.filter((item) => item.novelId !== action.payload.novelId);
          delete state.favorites.novelIdMap[action.payload.novelId];
          return;
        }

        state.favorites.novelIdMap[action.payload.novelId] = true;

        if (action.payload.favorite) {
          state.favorites.items = [
            action.payload.favorite,
            ...state.favorites.items.filter((item) => item.novelId !== action.payload.novelId),
          ];
        }
      })
      .addCase(toggleFavorite.rejected, (state, action) => {
        delete state.favorites.pendingNovelIds[action.meta.arg.novelId];
        state.favorites.error = getActionErrorMessage(action, 'Khong the cap nhat yeu thich');
      })
      .addCase(fetchHistories.pending, (state) => {
        state.histories.status = 'loading';
        state.histories.error = '';
      })
      .addCase(fetchHistories.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.histories = {
          ...createHistoryState(action.payload),
          status: 'succeeded',
          error: '',
        };
      })
      .addCase(fetchHistories.rejected, (state, action) => {
        state.isHydrated = true;
        state.histories.status = 'failed';
        state.histories.error = getActionErrorMessage(action, 'Khong the tai lich su doc');
      })
      .addCase(clearHistories.fulfilled, (state) => {
        state.histories = {
          ...createHistoryState([]),
          status: 'succeeded',
          error: '',
        };
      })
      .addCase(clearHistories.rejected, (state, action) => {
        state.histories.error = getActionErrorMessage(action, 'Khong the xoa lich su');
      })
      .addCase(fetchDownloads.pending, (state) => {
        state.downloads.status = 'loading';
        state.downloads.error = '';
      })
      .addCase(fetchDownloads.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.downloads = {
          ...createDownloadState(action.payload.items, action.payload.remoteMap),
          pendingChapterIds: state.downloads.pendingChapterIds,
          status: 'succeeded',
          error: '',
        };
      })
      .addCase(fetchDownloads.rejected, (state, action) => {
        state.isHydrated = true;
        state.downloads.status = 'failed';
        state.downloads.error = getActionErrorMessage(action, 'Khong the tai du lieu offline');
      })
      .addCase(saveChapterOffline.pending, (state, action) => {
        const chapterId = action.meta.arg.chapter.id || action.meta.arg.chapter.chapterId;
        state.downloads.pendingChapterIds[chapterId] = true;
        state.downloads.error = '';
      })
      .addCase(saveChapterOffline.fulfilled, (state, action) => {
        delete state.downloads.pendingChapterIds[action.payload.chapterId];
        state.downloads.status = 'succeeded';
        state.downloads.error = '';

        if (action.payload.mode !== 'added') {
          return;
        }

        state.downloads.items = [
          action.payload.item,
          ...state.downloads.items.filter((item) => item.chapterId !== action.payload.chapterId),
        ];
        state.downloads.chapterIdMap[action.payload.chapterId] = true;

        if (action.payload.remoteDownloadId) {
          state.downloads.remoteMap[action.payload.chapterId] = action.payload.remoteDownloadId;
        }
      })
      .addCase(saveChapterOffline.rejected, (state, action) => {
        const chapterId = action.meta.arg.chapter.id || action.meta.arg.chapter.chapterId;
        delete state.downloads.pendingChapterIds[chapterId];
        state.downloads.error = getActionErrorMessage(action, 'Khong the tai chuong');
      })
      .addCase(toggleChapterDownload.pending, (state, action) => {
        const chapterId = action.meta.arg.chapter.id || action.meta.arg.chapter.chapterId;
        state.downloads.pendingChapterIds[chapterId] = true;
        state.downloads.error = '';
      })
      .addCase(toggleChapterDownload.fulfilled, (state, action) => {
        delete state.downloads.pendingChapterIds[action.payload.chapterId];
        state.downloads.status = 'succeeded';
        state.downloads.error = '';

        if (action.payload.mode === 'removed') {
          state.downloads.items = state.downloads.items.filter((item) => item.chapterId !== action.payload.chapterId);
          delete state.downloads.chapterIdMap[action.payload.chapterId];
          delete state.downloads.remoteMap[action.payload.chapterId];
          return;
        }

        state.downloads.items = [
          action.payload.item,
          ...state.downloads.items.filter((item) => item.chapterId !== action.payload.chapterId),
        ];
        state.downloads.chapterIdMap[action.payload.chapterId] = true;

        if (action.payload.remoteDownloadId) {
          state.downloads.remoteMap[action.payload.chapterId] = action.payload.remoteDownloadId;
        }
      })
      .addCase(toggleChapterDownload.rejected, (state, action) => {
        const chapterId = action.meta.arg.chapter.id || action.meta.arg.chapter.chapterId;
        delete state.downloads.pendingChapterIds[chapterId];
        state.downloads.error = getActionErrorMessage(action, 'Khong the cap nhat offline');
      })
      .addCase(removeOfflineChapter.pending, (state, action) => {
        state.downloads.pendingChapterIds[action.meta.arg] = true;
        state.downloads.error = '';
      })
      .addCase(removeOfflineChapter.fulfilled, (state, action) => {
        delete state.downloads.pendingChapterIds[action.payload.chapterId];
        state.downloads.items = state.downloads.items.filter((item) => item.chapterId !== action.payload.chapterId);
        delete state.downloads.chapterIdMap[action.payload.chapterId];
        delete state.downloads.remoteMap[action.payload.chapterId];
      })
      .addCase(removeOfflineChapter.rejected, (state, action) => {
        delete state.downloads.pendingChapterIds[action.meta.arg];
        state.downloads.error = getActionErrorMessage(action, 'Khong the xoa du lieu offline');
      })
      .addCase(clearOfflineDownloads.fulfilled, (state) => {
        state.downloads = {
          ...createDownloadState([], {}),
          status: 'succeeded',
          error: '',
        };
      })
      .addCase(clearOfflineDownloads.rejected, (state, action) => {
        state.downloads.error = getActionErrorMessage(action, 'Khong the xoa cache offline');
      })
      .addCase(loginUser.fulfilled, () => ({
        ...initialState,
        isHydrated: true,
      }))
      .addCase(registerUser.fulfilled, () => ({
        ...initialState,
        isHydrated: true,
      }))
      .addCase(logoutUser.fulfilled, () => ({
        ...initialState,
        isHydrated: true,
      }));
  },
});

export const selectFavoriteItems = (state) => state.library.favorites.items;
export const selectFavoriteStatus = (state) => state.library.favorites.status;
export const selectFavoriteError = (state) => state.library.favorites.error;
export const selectIsNovelFavorite = (state, novelId) => Boolean(state.library.favorites.novelIdMap[novelId]);
export const selectIsFavoritePending = (state, novelId) =>
  Boolean(state.library.favorites.pendingNovelIds[novelId]);

export const selectHistoryItems = (state) => state.library.histories.items;
export const selectHistoryStatus = (state) => state.library.histories.status;
export const selectHistoryError = (state) => state.library.histories.error;

export const selectDownloadItems = (state) => state.library.downloads.items;
export const selectDownloadStatus = (state) => state.library.downloads.status;
export const selectDownloadError = (state) => state.library.downloads.error;
export const selectIsChapterDownloaded = (state, chapterId) =>
  Boolean(state.library.downloads.chapterIdMap[chapterId]);
export const selectIsChapterPending = (state, chapterId) =>
  Boolean(state.library.downloads.pendingChapterIds[chapterId]);
export const selectDownloadsByNovel = (state, novelId) =>
  novelId
    ? state.library.downloads.items.filter((item) => item.novelId === novelId)
    : state.library.downloads.items;

export default librarySlice.reducer;
