const TOKEN_KEY = 'project_token';
const USER_KEY = 'project_user';

function getStoredUser() {
  const rawUser = localStorage.getItem(USER_KEY);
  if (!rawUser) {
    return null;
  }

  try {
    return JSON.parse(rawUser);
  } catch {
    return null;
  }
}

export function useSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  const user = getStoredUser();

  const saveSession = ({ token: authToken, user: authUser }) => {
    localStorage.setItem(TOKEN_KEY, authToken);
    localStorage.setItem(USER_KEY, JSON.stringify(authUser));
  };

  const clearSession = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  };

  return {
    token,
    user,
    saveSession,
    clearSession,
  };
}
