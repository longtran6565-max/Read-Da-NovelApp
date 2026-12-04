import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import authApi from '../api/authApi';
import userApi from '../api/userApi';
import { clearSession, getSession, saveSession } from '../services/authStorage';

export const bootstrapAuth = createAsyncThunk('auth/bootstrap', async () => {
  try {
    const session = await getSession();

    if (!session) {
      return null;
    }

    const profileResponse = await userApi.getProfile();
    const user = profileResponse.data.data;

    await saveSession({
      ...session,
      user,
    });

    return user;
  } catch (_error) {
    await clearSession();
    return null;
  }
});

export const loginUser = createAsyncThunk('auth/login', async (payload) => {
  const response = await authApi.login(payload);
  await saveSession(response.data.data);
  return response.data.data;
});

export const registerUser = createAsyncThunk('auth/register', async (payload) => {
  const response = await authApi.register(payload);
  await saveSession(response.data.data);
  return response.data.data;
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  try {
    await authApi.logout();
  } catch (_error) {
    // Ignore remote logout errors and clear local session.
  }

  await clearSession();
  return null;
});

export const refreshUserProfile = createAsyncThunk('auth/refreshProfile', async () => {
  const profileResponse = await userApi.getProfile();
  const user = profileResponse.data.data;
  const session = await getSession();

  if (session) {
    await saveSession({
      ...session,
      user,
    });
  }

  return user;
});

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: null,
    isBootstrapping: true,
  },
  reducers: {
    setUser(state, action) {
      state.user = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapAuth.pending, (state) => {
        state.isBootstrapping = true;
      })
      .addCase(bootstrapAuth.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isBootstrapping = false;
      })
      .addCase(bootstrapAuth.rejected, (state) => {
        state.user = null;
        state.isBootstrapping = false;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.user = action.payload.user;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
      })
      .addCase(refreshUserProfile.fulfilled, (state, action) => {
        state.user = action.payload;
      });
  },
});

export const { setUser } = authSlice.actions;

export const selectAuthUser = (state) => state.auth.user;
export const selectAuthBootstrapping = (state) => state.auth.isBootstrapping;

export default authSlice.reducer;
