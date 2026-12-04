import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

import { DEFAULT_READER_SETTINGS } from '../utils/constants';
import { getReaderSettings, saveReaderSettings } from '../services/readingSettings';

export const bootstrapReaderSettings = createAsyncThunk('reader/bootstrap', async () => {
  return getReaderSettings();
});

export const updateReaderSettings = createAsyncThunk(
  'reader/updateSettings',
  async (partialSettings, { getState }) => {
    const nextSettings = {
      ...getState().reader.settings,
      ...partialSettings,
    };

    await saveReaderSettings(nextSettings);
    return nextSettings;
  },
);

export const resetReaderSettings = createAsyncThunk('reader/resetSettings', async () => {
  await saveReaderSettings(DEFAULT_READER_SETTINGS);
  return DEFAULT_READER_SETTINGS;
});

const readerSlice = createSlice({
  name: 'reader',
  initialState: {
    settings: DEFAULT_READER_SETTINGS,
    isReady: false,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(bootstrapReaderSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
        state.isReady = true;
      })
      .addCase(bootstrapReaderSettings.rejected, (state) => {
        state.settings = DEFAULT_READER_SETTINGS;
        state.isReady = true;
      })
      .addCase(updateReaderSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
      })
      .addCase(resetReaderSettings.fulfilled, (state, action) => {
        state.settings = action.payload;
      });
  },
});

export const selectReaderSettings = (state) => state.reader.settings;
export const selectReaderReady = (state) => state.reader.isReady;

export default readerSlice.reducer;
