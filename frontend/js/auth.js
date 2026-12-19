const Auth = (() => {
  const TOKEN_KEY = 'novamart_token';
  let currentUser = null;

  const getToken = () => localStorage.getItem(TOKEN_KEY);

  const isLoggedIn = () => Boolean(getToken());

  const saveSession = (token, user) => {
    localStorage.setItem(TOKEN_KEY, token);
    currentUser = user;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    currentUser = null;
    window.location.href = '/login.html';
  };

  const fetchCurrentUser = async () => {
    if (!getToken()) {
      currentUser = null;
      return null;
    }
    if (currentUser) return currentUser;

    try {
      const data = await API.get('/auth/me');
      currentUser = data.user;
      return currentUser;
    } catch (_err) {
      localStorage.removeItem(TOKEN_KEY);
      currentUser = null;
      return null;
    }
  };

  const getCachedUser = () => currentUser;

  return {
    getToken,
    isLoggedIn,
    saveSession,
    logout,
    fetchCurrentUser,
    getCachedUser,
  };
})();
