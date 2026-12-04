import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';

import { READER_BACKGROUNDS } from '../utils/constants';
import {
  resetReaderSettings,
  selectReaderReady,
  selectReaderSettings,
  updateReaderSettings,
} from '../store/readerSlice';

export default function useReaderSettings() {
  const dispatch = useDispatch();
  const settings = useSelector(selectReaderSettings);
  const isReady = useSelector(selectReaderReady);

  const selectedBackground =
    READER_BACKGROUNDS.find((item) => item.key === settings.backgroundKey) || READER_BACKGROUNDS[0];
  const background = settings.darkMode
    ? READER_BACKGROUNDS.find((item) => item.key === 'night') || selectedBackground
    : selectedBackground;

  return useMemo(
    () => ({
      settings,
      background,
      isReady,
      setDarkMode: (darkMode) => dispatch(updateReaderSettings({ darkMode })).unwrap(),
      setFontSize: (fontSize) => dispatch(updateReaderSettings({ fontSize })).unwrap(),
      setBackgroundKey: (backgroundKey) => dispatch(updateReaderSettings({ backgroundKey })).unwrap(),
      resetSettings: () => dispatch(resetReaderSettings()).unwrap(),
    }),
    [background, dispatch, isReady, settings],
  );
}
