import * as SecureStore from 'expo-secure-store';

const SESSION_KEY = 'NOVEL_READER_SESSION';

export const getSession = async () => {
  const sessionString = await SecureStore.getItemAsync(SESSION_KEY);

  if (!sessionString) {
    return null;
  }

  try {
    return JSON.parse(sessionString);
  } catch (_error) {
    await SecureStore.deleteItemAsync(SESSION_KEY);
    return null;
  }
};

export const saveSession = async (session) => {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session));
};

export const clearSession = async () => {
  await SecureStore.deleteItemAsync(SESSION_KEY);
};

export const updateSessionTokens = async ({ accessToken, refreshToken, user }) => {
  const currentSession = await getSession();

  if (!currentSession) {
    return null;
  }

  const nextSession = {
    ...currentSession,
    accessToken: accessToken || currentSession.accessToken,
    refreshToken: refreshToken || currentSession.refreshToken,
    user: user || currentSession.user,
  };

  await saveSession(nextSession);
  return nextSession;
};

