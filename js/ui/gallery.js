import { PAGE_SIZE } from "../config.js";
import { getFavorites } from "../services/favorites.js";
import { buildCard } from "./card.js";

export const getGallery = () => document.querySelector(".gallery");

export function showGalleryMessage(text, { error = false } = {}) {
  const gallery = getGallery();
  if (!gallery) return;

  const message = document.createElement("p");
  message.className = error ? "gallery-error" : "gallery-empty";
  message.setAttribute("role", error ? "alert" : "status");
  message.textContent = text;
  gallery.replaceChildren(message);
}

function appendCards(gallery, medias, append) {
  const favorites = getFavorites();
  const fragment = document.createDocumentFragment();
  medias.forEach((media) => fragment.append(buildCard(media, favorites.has(media.id))));

  if (append) gallery.append(fragment);
  else gallery.replaceChildren(fragment);
}

let stop = null;

/**
 * Affiche `list` par pages de `pageSize` (défilement infini via IntersectionObserver).
 * Un nouvel appel annule proprement le rendu précédent.
 */
export function renderPaginated(
  list,
  { pageSize = PAGE_SIZE, emptyMessage = "Aucun média trouvé." } = {},
) {
  const gallery = getGallery();
  if (!gallery) return;

  stop?.();
  stop = null;

  if (list.length === 0) {
    showGalleryMessage(emptyMessage);
    return;
  }

  let index = 0;
  let busy = false;
  let cancelled = false;

  const sentinel = document.createElement("div");
  sentinel.setAttribute("aria-hidden", "true");
  sentinel.style.height = "1px";

  const observer = new IntersectionObserver(
    (entries) => {
      if (entries.some((entry) => entry.isIntersecting)) loadNext();
    },
    { rootMargin: "400px" },
  );

  stop = () => {
    cancelled = true;
    observer.disconnect();
    sentinel.remove();
  };

  async function loadNext() {
    if (busy || cancelled) return; // une page à la fois
    busy = true;

    const start = index;
    appendCards(gallery, list.slice(start, start + pageSize), start > 0);
    index += pageSize;

    // On attend le décodage des images (3 s max) pour que la sentinelle
    // soit déjà repoussée vers le bas avant de relancer l'observation.
    const images = [...gallery.querySelectorAll(".gallery-image img")].slice(-pageSize);
    await Promise.race([
      Promise.allSettled(images.map((img) => img.decode())),
      new Promise((resolve) => setTimeout(resolve, 3000)),
    ]);

    if (cancelled) return;
    busy = false;

    if (index >= list.length) {
      stop();
      return;
    }

    gallery.after(sentinel);
    observer.unobserve(sentinel); // force une nouvelle évaluation
    observer.observe(sentinel);
  }

  loadNext();
}
