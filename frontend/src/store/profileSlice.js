import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import notificationApi from '../api/notificationApi';
import userApi from '../api/userApi';
import { getSession, saveSession } from '../services/authStorage';
import { getProfileCache } from '../services/profileStorage';
import { fetchDownloads, fetchFavorites, fetchHistories, removeOfflineChapter, saveChapterOffline, toggleChapterDownload, toggleFavorite, clearHistories } from './librarySlice';
import { loginUser, logoutUser, refreshUserProfile, registerUser, setUser } from './authSlice';

const initialState = {
  isHydrated: false,
  data: null,
  notificationCount: 0,
  status: 'idle',
  error: '',
};

const getActionErrorMessage = (action, fallback) => action.payload || action.error?.message || fallback;

const buildSessionUser = (profile) => ({
  id: profile.id,
  fullName: profile.fullName,
  email: profile.email,
  avatar: profile.avatar,
  role: profile.role,
  status: profile.status,
  createdAt: profile.createdAt,
  updatedAt: profile.updatedAt,
});

const mergeUserIntoProfile = (state, user) => {
  if (!state.data || !user) {
    return;
  }

  state.data = {
    ...state.data,
    ...user,
  };
};

const updateStatCount = (state, key, value) => {
  if (!state.data?.stats) {
    return;
  }

  state.data.stats[key] = Math.max(0, value);
};

export const buildPersistedProfileState = (state) => {
  if (!state.isHydrated) {
    return null;
  }

  return {
    data: state.data,
    notificationCount: state.notificationCount,
  };
};

export const hydrateProfileCache = createAsyncThunk('profile/hydrateCache', async () => {
  return getProfileCache();
});

export const fetchProfileDashboard = createAsyncThunk(
  'profile/fetchDashboard',
  async (_, { dispatch, rejectWithValue }) => {
    try {
      const [profileResponse, notificationResponse] = await Promise.all([
        userApi.getProfile(),
        notificationApi.getNotifications(),
      ]);

      const profile = profileResponse.data.data;
      const notificationCount = notificationResponse.data.data.filter((item) => !item.isRead).length;
      const session = await getSession();

      if (session) {
        await saveSession({
          ...session,
          user: buildSessionUser(profile),
        });
      }

      dispatch(setUser(buildSessionUser(profile)));

      return {
        profile,
        notificationCount,
      };
    } catch (error) {
      return rejectWithValue(error.response?.data?.message || 'Khong the tai ho so doc');
    }
  },
);

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(hydrateProfileCache.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.data = action.payload?.data || null;
        state.notificationCount = action.payload?.notificationCount || 0;
        state.status = action.payload?.data ? 'succeeded' : 'idle';
        state.error = '';
      })
      .addCase(hydrateProfileCache.rejected, (state) => {
        state.isHydrated = true;
      })
      .addCase(fetchProfileDashboard.pending, (state) => {
        state.status = 'loading';
        state.error = '';
      })
      .addCase(fetchProfileDashboard.fulfilled, (state, action) => {
        state.isHydrated = true;
        state.data = action.payload.profile;
        state.notificationCount = action.payload.notificationCount;
        state.status = 'succeeded';
        state.error = '';
      })
      .addCase(fetchProfileDashboard.rejected, (state, action) => {
        state.isHydrated = true;
        state.status = 'failed';
        state.error = getActionErrorMessage(action, 'Khong the tai ho so doc');
      })
      .addCase(refreshUserProfile.fulfilled, (state, action) => {
        mergeUserIntoProfile(state, action.payload);
      })
      .addCase(setUser, (state, action) => {
        mergeUserIntoProfile(state, action.payload);
      })
      .addCase(fetchFavorites.fulfilled, (state, action) => {
        updateStatCount(state, 'favoriteCount', action.payload.length);
      })
      .addCase(toggleFavorite.fulfilled, (state, action) => {
        if (!state.data?.stats) {
          return;
        }

        const currentCount = state.data.stats.favoriteCount || 0;

        updateStatCount(
          state,
          'favoriteCount',
          action.payload.mode === 'removed' ? currentCount - 1 : currentCount + 1,
        );
      })
      .addCase(fetchHistories.fulfilled, (state, action) => {
        updateStatCount(state, 'readNovelCount', action.payload.length);
      })
      .addCase(clearHistories.fulfilled, (state) => {
        updateStatCount(state, 'readNovelCount', 0);
      })
      .addCase(fetchDownloads.fulfilled, (state, action) => {
        if (typeof action.payload.remoteCount === 'number') {
          updateStatCount(state, 'downloadCount', action.payload.remoteCount);
        }
      })
      .addCase(saveChapterOffline.fulfilled, (state, action) => {
        if (action.payload.mode !== 'added' || !state.data?.stats) {
          return;
        }

        updateStatCount(state, 'downloadCount', (state.data.stats.downloadCount || 0) + 1);
      })
      .addCase(toggleChapterDownload.fulfilled, (state, action) => {
        if (!state.data?.stats) {
          return;
        }

        const currentCount = state.data.stats.downloadCount || 0;

        if (action.payload.mode === 'removed') {
          updateStatCount(state, 'downloadCount', currentCount - 1);
          return;
        }

        updateStatCount(state, 'downloadCount', currentCount + 1);
      })
      .addCase(removeOfflineChapter.fulfilled, (state) => {
        if (!state.data?.stats) {
          return;
        }

        updateStatCount(state, 'downloadCount', (state.data.stats.downloadCount || 0) - 1);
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

export const selectProfileData = (state) => state.profile.data;
export const selectProfileNotificationCount = (state) => state.profile.notificationCount;
export const selectProfileStatus = (state) => state.profile.status;
export const selectProfileError = (state) => state.profile.error;

export default profileSlice.reducer;
