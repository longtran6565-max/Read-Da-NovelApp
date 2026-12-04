import AsyncStorage from '@react-native-async-storage/async-storage';

const LIBRARY_CACHE_KEY = 'NOVEL_READER_LIBRARY_CACHE';
const LIBRARY_CACHE_VERSION = 1;

export const getLibraryCache = async () => {
  const cacheString = await AsyncStorage.getItem(LIBRARY_CACHE_KEY);

  if (!cacheString) {
    return null;
  }

  try {
    const payload = JSON.parse(cacheString);

    if (payload.version !== LIBRARY_CACHE_VERSION) {
      return null;
    }

    return payload.data || null;
  } catch (_error) {
    return null;
  }
};

export const saveLibraryCache = async (data) => {
  await AsyncStorage.setItem(
    LIBRARY_CACHE_KEY,
    JSON.stringify({
      version: LIBRARY_CACHE_VERSION,
      data,
    }),
  );
};

export const clearLibraryCache = async () => {
  await AsyncStorage.removeItem(LIBRARY_CACHE_KEY);
};
