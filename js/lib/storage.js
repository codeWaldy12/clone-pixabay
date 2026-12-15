/** Accès à localStorage tolérant aux erreurs (mode privé, quota, accès bloqué). */

export function getStorage(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function saveStorage(key, value) {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
