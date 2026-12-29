/**
 * Pure storage adapter abstraction so Core Logic has zero direct dependency on window/localStorage.
 */

export function createBrowserStorage() {
  try {
    if (typeof globalThis !== 'undefined' && globalThis.localStorage) {
      return {
        getItem(key) {
          try {
            return globalThis.localStorage.getItem(key);
          } catch {
            return null;
          }
        },
        setItem(key, value) {
          try {
            globalThis.localStorage.setItem(key, value);
          } catch {
            // Ignore quota or privacy mode errors
          }
        },
        removeItem(key) {
          try {
            globalThis.localStorage.removeItem(key);
          } catch {
            // Ignore storage errors
          }
        },
      };
    }
  } catch {
    // Fallback to null storage
  }
  return createMemoryStorage();
}

export function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem(key) {
      return store.has(key) ? store.get(key) : null;
    },
    setItem(key, value) {
      store.set(key, String(value));
    },
    removeItem(key) {
      store.delete(key);
    },
  };
}
