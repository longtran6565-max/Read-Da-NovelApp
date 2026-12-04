import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';

import categoryApi from '../api/categoryApi';
import chapterApi from '../api/chapterApi';
import novelApi from '../api/novelApi';
import { getDownloadedChapter } from '../services/offlineStorage';
import { getCatalogCache } from '../services/catalogStorage';

const DEFAULT_SEARCH_FILTERS = {
  keyword: '',
  categoryId: '',
  status: '',
  sortBy: '',
};

const EMPTY_LIST_ENTRY = {
  items: [],
  status: 'idle',
  error: '',
};

const EMPTY_DETAIL_ENTRY = {
  data: null,
  status: 'idle',
  error: '',
};

const createListEntry = (items = []) => ({
  items,
  status: 'succeeded',
  error: '',
});

const getErrorMessage = (error, fallback) => error.response?.data?.message || fallback;

const initialState = {
  isHydrated: false,
  home: {
    featured: [],
    latest: [],
    popular: [],
    status: 'idle',
    error: '',
  },
  categories: {
    items: [],
    status: 'idle',
    error: '',
  },
  search: {
    filters: DEFAULT_SEARCH_FILTERS,
    results: [],
    pagination: null,
    status: 'idle',
    error: '',
    hasSearched: false,
  },
  categoryShelves: {},
  novelDetails: {},
  chapterLists: {},
  chapterDetails: {},
};

export const buildPersistedCatalogState = (state) => {
  if (!state.isHydrated) {
    return null;
  }

  return {
    home: {
      featured: state.home.featured,
      latest: state.home.latest,
      popular: state.home.popular,
    },
    categories: state.categories.items,
    search: {
      filters: state.search.filters,
      results: state.search.results,
      pagination: state.search.pagination,
      hasSearched: state.search.hasSearched,
    },
  };
};

export const hydrateCatalogCache = createAsyncThunk('catalog/hydrateCache', async () => {
  return getCatalogCache();
});

export const fetchHomeFeed = createAsyncThunk('catalog/fetchHomeFeed', async () => {
  const [featured, latest, popular, categories] = await Promise.all([
    novelApi.getFeaturedNovels(),
    novelApi.getLatestNovels(),
    novelApi.getPopularNovels(),
    categoryApi.getCategories(),
  ]);

  return {
    featured: featured.data.data,
    latest: latest.data.data,
    popular: popular.data.data,
    categories: categories.data.data,
  };
});

export const fetchCategories = createAsyncThunk('catalog/fetchCategories', async () => {
  const response = await categoryApi.getCategories();
  return response.data.data;
});

export const runNovelSearch = createAsyncThunk(
  'catalog/runNovelSearch',
  async (overrideFilters = {}, { getState }) => {
    const currentFilters = getState().catalog.search.filters;
    const filters = {
      ...currentFilters,
      ...overrideFilters,
    };

    const response = await novelApi.searchNovels(filters);

    return {
      filters,
      items: response.data.data,
      pagination: response.data.pagination,
    };
  },
);

export const fetchCategoryShelf = createAsyncThunk('catalog/fetchCategoryShelf', async (categoryId) => {
  const response = await novelApi.getNovels({ categoryId });

  return {
    categoryId,
    items: response.data.data,
  };
});

export const fetchNovelDetail = createAsyncThunk('catalog/fetchNovelDetail', async (novelId) => {
  const response = await novelApi.getNovelDetail(novelId);
  return response.data.data;
});

export const fetchChapterList = createAsyncThunk('catalog/fetchChapterList', async (novelId) => {
  const response = await chapterApi.getChapterList(novelId);

  return {
    novelId,
    items: response.data.data,
  };
});

export const fetchChapterDetail = createAsyncThunk('catalog/fetchChapterDetail', async (chapterId) => {
  const offlineChapter = await getDownloadedChapter(chapterId);

  if (offlineChapter) {
    return {
      chapterId,
      data: {
        ...offlineChapter,
        id: offlineChapter.chapterId,
        novelId: offlineChapter.novelId,
        title: offlineChapter.chapterTitle,
        chapterNumber: offlineChapter.chapterNumber,
        content: offlineChapter.content,
        isOffline: true,
        previousChapterId: null,
        nextChapterId: null,
      },
    };
  }

  const response = await chapterApi.getChapterDetail(chapterId);

  return {
    chapterId,
    data: response.data.data,
  };
});

const catalogSlice = createSlice({
  name: 'catalog',
  initialState,
  reducers: {
    setSearchFilters(state, action) {
      state.search.filters = {
        ...state.search.filters,
        ...action.payload,
      };
      state.isHydrated = true;
    },
    resetSearchState(state) {
      state.search = {
        filters: DEFAULT_SEARCH_FILTERS,
        results: [],
        pagination: null,
        status: 'idle',
        error: '',
        hasSearched: false,
      };
      state.isHydrated = true;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(hydrateCatalogCache.fulfilled, (state, action) => {
        state.isHydrated = true;

        if (!action.payload) {
          return;
        }

        state.home.featured = action.payload.home?.featured || [];
        state.home.latest = action.payload.home?.latest || [];
        state.home.popular = action.payload.home?.popular || [];
        state.categories.items = action.payload.categories || [];
        state.search.filters = {
          ...DEFAULT_SEARCH_FILTERS,
          ...(action.payload.search?.filters || {}),
        };
        state.search.results = action.payload.search?.results || [];
        state.search.pagination = action.payload.search?.pagination || null;
        state.search.hasSearched = Boolean(action.payload.search?.hasSearched);
      })
      .addCase(hydrateCatalogCache.rejected, (state) => {
        state.isHydrated = true;
      })
      .addCase(fetchHomeFeed.pending, (state) => {
        state.home.status = 'loading';
        state.home.error = '';
      })
      .addCase(fetchHomeFeed.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.home.featured = action.payload.featured;
        state.home.latest = action.payload.latest;
        state.home.popular = action.payload.popular;
        state.home.status = 'succeeded';
        state.home.error = '';
        state.categories.items = action.payload.categories;
        state.categories.status = 'succeeded';
        state.categories.error = '';
      })
      .addCase(fetchHomeFeed.rejected, (state, action) => {
        state.isHydrated = true;
        state.home.status = 'failed';
        state.home.error = getErrorMessage(action.error, 'Khong the tai thu vien');
      })
      .addCase(fetchCategories.pending, (state) => {
        state.categories.status = 'loading';
        state.categories.error = '';
      })
      .addCase(fetchCategories.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.categories.items = action.payload;
        state.categories.status = 'succeeded';
        state.categories.error = '';
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        state.isHydrated = true;
        state.categories.status = 'failed';
        state.categories.error = getErrorMessage(action.error, 'Khong the tai danh sach the loai');
      })
      .addCase(runNovelSearch.pending, (state) => {
        state.search.status = 'loading';
        state.search.error = '';
      })
      .addCase(runNovelSearch.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.search.filters = action.payload.filters;
        state.search.results = action.payload.items;
        state.search.pagination = action.payload.pagination;
        state.search.status = 'succeeded';
        state.search.error = '';
        state.search.hasSearched = true;
      })
      .addCase(runNovelSearch.rejected, (state, action) => {
        state.isHydrated = true;
        state.search.status = 'failed';
        state.search.error = getErrorMessage(action.error, 'Khong the tim truyen');
        state.search.hasSearched = true;
      })
      .addCase(fetchCategoryShelf.pending, (state, action) => {
        state.categoryShelves[action.meta.arg] = {
          ...(state.categoryShelves[action.meta.arg] || EMPTY_LIST_ENTRY),
          status: 'loading',
          error: '',
        };
      })
      .addCase(fetchCategoryShelf.fulfilled, (state, action) => {
        state.categoryShelves[action.payload.categoryId] = createListEntry(action.payload.items);
      })
      .addCase(fetchCategoryShelf.rejected, (state, action) => {
        state.categoryShelves[action.meta.arg] = {
          ...(state.categoryShelves[action.meta.arg] || EMPTY_LIST_ENTRY),
          status: 'failed',
          error: getErrorMessage(action.error, 'Khong the tai truyen theo the loai'),
        };
      })
      .addCase(fetchNovelDetail.pending, (state, action) => {
        state.novelDetails[action.meta.arg] = {
          ...(state.novelDetails[action.meta.arg] || EMPTY_DETAIL_ENTRY),
          status: 'loading',
          error: '',
        };
      })
      .addCase(fetchNovelDetail.fulfilled, (state, action) => {
        state.novelDetails[action.payload.id] = {
          data: action.payload,
          status: 'succeeded',
          error: '',
        };
      })
      .addCase(fetchNovelDetail.rejected, (state, action) => {
        state.novelDetails[action.meta.arg] = {
          ...(state.novelDetails[action.meta.arg] || EMPTY_DETAIL_ENTRY),
          status: 'failed',
          error: getErrorMessage(action.error, 'Khong the tai tac pham'),
        };
      })
      .addCase(fetchChapterList.pending, (state, action) => {
        state.chapterLists[action.meta.arg] = {
          ...(state.chapterLists[action.meta.arg] || EMPTY_LIST_ENTRY),
          status: 'loading',
          error: '',
        };
      })
      .addCase(fetchChapterList.fulfilled, (state, action) => {
        state.chapterLists[action.payload.novelId] = createListEntry(action.payload.items);
      })
      .addCase(fetchChapterList.rejected, (state, action) => {
        state.chapterLists[action.meta.arg] = {
          ...(state.chapterLists[action.meta.arg] || EMPTY_LIST_ENTRY),
          status: 'failed',
          error: getErrorMessage(action.error, 'Khong the tai danh sach chuong'),
        };
      })
      .addCase(fetchChapterDetail.pending, (state, action) => {
        state.chapterDetails[action.meta.arg] = {
          ...(state.chapterDetails[action.meta.arg] || EMPTY_DETAIL_ENTRY),
          status: 'loading',
          error: '',
        };
      })
      .addCase(fetchChapterDetail.fulfilled, (state, action) => {
        state.chapterDetails[action.payload.chapterId] = {
          data: action.payload.data,
          status: 'succeeded',
          error: '',
        };
      })
      .addCase(fetchChapterDetail.rejected, (state, action) => {
        state.chapterDetails[action.meta.arg] = {
          ...(state.chapterDetails[action.meta.arg] || EMPTY_DETAIL_ENTRY),
          status: 'failed',
          error: getErrorMessage(action.error, 'Khong the tai noi dung chuong'),
        };
      });
  },
});

export const { setSearchFilters, resetSearchState } = catalogSlice.actions;

export const selectHomeSection = (state) => state.catalog.home;
export const selectCategorySection = (state) => state.catalog.categories;
export const selectSearchSection = (state) => state.catalog.search;

export const selectHomeData = createSelector(
  [selectHomeSection, selectCategorySection],
  (home, categories) => ({
    featured: home.featured,
    latest: home.latest,
    popular: home.popular,
    categories: categories.items,
  }),
);

export const selectSearchFilters = createSelector([selectSearchSection], (search) => search.filters);
export const selectSearchResults = createSelector([selectSearchSection], (search) => search.results);
export const selectCategoryItems = createSelector([selectCategorySection], (categories) => categories.items);

export const selectCategoryShelfEntry = (state, categoryId) =>
  state.catalog.categoryShelves[categoryId] || EMPTY_LIST_ENTRY;

export const selectNovelDetailEntry = (state, novelId) =>
  state.catalog.novelDetails[novelId] || EMPTY_DETAIL_ENTRY;

export const selectChapterListEntry = (state, novelId) =>
  state.catalog.chapterLists[novelId] || EMPTY_LIST_ENTRY;

export const selectChapterDetailEntry = (state, chapterId) =>
  state.catalog.chapterDetails[chapterId] || EMPTY_DETAIL_ENTRY;

export default catalogSlice.reducer;
