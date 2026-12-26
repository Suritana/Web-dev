/** localStorage, который не ломает приложение, если хранилище запрещено или переполнено. */
export const safeStorage = {
  getItem(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // приложение продолжает работать без сохранения
    }
  },
};
