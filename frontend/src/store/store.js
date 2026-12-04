import { configureStore } from '@reduxjs/toolkit';

import authReducer from './authSlice';
import catalogReducer, { buildPersistedCatalogState } from './catalogSlice';
import libraryReducer, { buildPersistedLibraryState } from './librarySlice';
import profileReducer, { buildPersistedProfileState } from './profileSlice';
import readerReducer from './readerSlice';
import { saveCatalogCache } from '../services/catalogStorage';
import { saveLibraryCache } from '../services/libraryStorage';
import { saveProfileCache } from '../services/profileStorage';

const store = configureStore({
  reducer: {
    auth: authReducer,
    catalog: catalogReducer,
    library: libraryReducer,
    profile: profileReducer,
    reader: readerReducer,
  },
});

const buildPersistedSnapshot = (state) => ({
  catalog: buildPersistedCatalogState(state.catalog),
  library: buildPersistedLibraryState(state.library),
  profile: buildPersistedProfileState(state.profile),
});

let previousSnapshot = JSON.stringify(buildPersistedSnapshot(store.getState()));
let persistTimer = null;

store.subscribe(() => {
  const snapshot = buildPersistedSnapshot(store.getState());
  const serializedSnapshot = JSON.stringify(snapshot);

  if (serializedSnapshot === previousSnapshot) {
    return;
  }

  previousSnapshot = serializedSnapshot;

  if (persistTimer) {
    globalThis.clearTimeout(persistTimer);
  }

  persistTimer = globalThis.setTimeout(() => {
    if (snapshot.catalog) {
      saveCatalogCache(snapshot.catalog).catch(() => undefined);
    }

    if (snapshot.library) {
      saveLibraryCache(snapshot.library).catch(() => undefined);
    }

    if (snapshot.profile) {
      saveProfileCache(snapshot.profile).catch(() => undefined);
    }
  }, 250);
});

export default store;
