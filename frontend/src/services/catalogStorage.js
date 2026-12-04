import AsyncStorage from '@react-native-async-storage/async-storage';

const CATALOG_CACHE_KEY = 'NOVEL_READER_CATALOG_CACHE';
const CATALOG_CACHE_VERSION = 1;

export const getCatalogCache = async () => {
  const cacheString = await AsyncStorage.getItem(CATALOG_CACHE_KEY);

  if (!cacheString) {
    return null;
  }

  try {
    const payload = JSON.parse(cacheString);

    if (payload.version !== CATALOG_CACHE_VERSION) {
      return null;
    }

    return payload.data || null;
  } catch (_error) {
    return null;
  }
};

export const saveCatalogCache = async (data) => {
  await AsyncStorage.setItem(
    CATALOG_CACHE_KEY,
    JSON.stringify({
      version: CATALOG_CACHE_VERSION,
      data,
    }),
  );
};

export const clearCatalogCache = async () => {
  await AsyncStorage.removeItem(CATALOG_CACHE_KEY);
};
