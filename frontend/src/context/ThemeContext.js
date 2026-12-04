import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';

import { DEFAULT_READER_SETTINGS, READER_BACKGROUNDS } from '../utils/constants';
import { getReaderSettings, saveReaderSettings } from '../services/readingSettings';

export const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_READER_SETTINGS);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const loadSettings = async () => {
      const storedSettings = await getReaderSettings();
      setSettings(storedSettings);
      setIsReady(true);
    };

    loadSettings();
  }, []);

  const updateSettings = useCallback(async (partialSettings) => {
    const nextSettings = {
      ...settings,
      ...partialSettings,
    };

    setSettings(nextSettings);
    await saveReaderSettings(nextSettings);
    return nextSettings;
  }, [settings]);

  const selectedBackground =
    READER_BACKGROUNDS.find((item) => item.key === settings.backgroundKey) || READER_BACKGROUNDS[0];
  const background = settings.darkMode
    ? READER_BACKGROUNDS.find((item) => item.key === 'night') || selectedBackground
    : selectedBackground;

  const value = useMemo(
    () => ({
      settings,
      background,
      isReady,
      setDarkMode: (darkMode) => updateSettings({ darkMode }),
      setFontSize: (fontSize) => updateSettings({ fontSize }),
      setBackgroundKey: (backgroundKey) => updateSettings({ backgroundKey }),
      resetSettings: () => updateSettings(DEFAULT_READER_SETTINGS),
    }),
    [settings, background, isReady, updateSettings],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
