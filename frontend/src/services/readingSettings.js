import AsyncStorage from '@react-native-async-storage/async-storage';

import { DEFAULT_READER_SETTINGS } from '../utils/constants';

const READER_SETTINGS_KEY = 'NOVEL_READER_SETTINGS';

export const getReaderSettings = async () => {
  const settingsString = await AsyncStorage.getItem(READER_SETTINGS_KEY);

  if (!settingsString) {
    return DEFAULT_READER_SETTINGS;
  }

  try {
    return {
      ...DEFAULT_READER_SETTINGS,
      ...JSON.parse(settingsString),
    };
  } catch (_error) {
    return DEFAULT_READER_SETTINGS;
  }
};

export const saveReaderSettings = async (settings) => {
  await AsyncStorage.setItem(READER_SETTINGS_KEY, JSON.stringify(settings));
  return settings;
};

