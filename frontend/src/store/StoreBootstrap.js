import { useEffect } from 'react';
import { useDispatch } from 'react-redux';

import { setAxiosUnauthorizedHandler } from '../api/axiosClient';
import { bootstrapAuth, logoutUser } from './authSlice';
import { hydrateCatalogCache } from './catalogSlice';
import { hydrateLibraryCache } from './librarySlice';
import { hydrateProfileCache } from './profileSlice';
import { bootstrapReaderSettings } from './readerSlice';

export default function StoreBootstrap({ children }) {
  const dispatch = useDispatch();

  useEffect(() => {
    dispatch(bootstrapAuth());
    dispatch(bootstrapReaderSettings());
    dispatch(hydrateCatalogCache());
    dispatch(hydrateLibraryCache());
    dispatch(hydrateProfileCache());
  }, [dispatch]);

  useEffect(() => {
    setAxiosUnauthorizedHandler(async () => {
      try {
        await dispatch(logoutUser()).unwrap();
      } catch (_error) {
        // Ignore logout cascade errors triggered by expired sessions.
      }
    });

    return () => {
      setAxiosUnauthorizedHandler(null);
    };
  }, [dispatch]);

  return children;
}
