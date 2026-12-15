import { STORAGE_KEYS, THEMES } from "../config.js";
import { getStorage, saveStorage } from "../lib/storage.js";

/**
 * Thème choisi > thème du système. Le thème est déjà posé avant le premier
 * rendu par le script inline des pages (pas de flash) ; ici on synchronise
 * l'interrupteur et on réagit aux changements.
 */
export function initTheme() {
  const root = document.documentElement;
  const toggle = document.querySelector(".checkbox");
  const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

  const apply = (theme) => {
    root.dataset.theme = theme;
    if (toggle) toggle.checked = theme === "dark";
  };

  const saved = getStorage(STORAGE_KEYS.theme);
  apply(THEMES.includes(saved) ? saved : systemDark.matches ? "dark" : "light");

  systemDark.addEventListener("change", (e) => {
    if (!THEMES.includes(getStorage(STORAGE_KEYS.theme))) {
      apply(e.matches ? "dark" : "light");
    }
  });

  toggle?.addEventListener("change", () => {
    const theme = toggle.checked ? "dark" : "light";
    apply(theme);
    saveStorage(STORAGE_KEYS.theme, theme);
  });
}
