import { STORAGE_KEYS } from "../config.js";
import { getStorage, saveStorage } from "../lib/storage.js";

/**
 * localStorage est la seule source de vérité.
 * Chaque écriture relit d'abord le stockage : deux onglets ouverts en même
 * temps ne s'écrasent plus mutuellement leurs favoris.
 * L'ordre d'insertion du Set = ordre d'ajout (le plus ancien en premier).
 */
export function getFavorites() {
  try {
    const parsed = JSON.parse(getStorage(STORAGE_KEYS.favorites) || "[]");
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

function save(favorites) {
  return saveStorage(STORAGE_KEYS.favorites, JSON.stringify([...favorites]));
}

export const isFavorite = (id) => getFavorites().has(id);

/** Bascule un favori et renvoie son nouvel état. */
export function toggleFavorite(id) {
  const favorites = getFavorites();
  const nowFavorite = !favorites.has(id);
  if (nowFavorite) favorites.add(id);
  else favorites.delete(id);
  save(favorites);
  return nowFavorite;
}

export function clearFavorites() {
  save(new Set());
}
