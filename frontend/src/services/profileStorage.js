import AsyncStorage from '@react-native-async-storage/async-storage';

const PROFILE_CACHE_KEY = 'NOVEL_READER_PROFILE_CACHE';
const PROFILE_CACHE_VERSION = 1;

export const getProfileCache = async () => {
  const cacheString = await AsyncStorage.getItem(PROFILE_CACHE_KEY);

  if (!cacheString) {
    return null;
  }

  try {
    const payload = JSON.parse(cacheString);

    if (payload.version !== PROFILE_CACHE_VERSION) {
      return null;
    }

    return payload.data || null;
  } catch (_error) {
    return null;
  }
};

export const saveProfileCache = async (data) => {
  await AsyncStorage.setItem(
    PROFILE_CACHE_KEY,
    JSON.stringify({
      version: PROFILE_CACHE_VERSION,
      data,
    }),
  );
};

export const clearProfileCache = async () => {
  await AsyncStorage.removeItem(PROFILE_CACHE_KEY);
};
