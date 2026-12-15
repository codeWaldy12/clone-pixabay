import { toggleFavorite } from "../services/favorites.js";
import { indexById } from "../services/medias.js";
import { setFavoriteState } from "./card.js";
import { showToast } from "./toast.js";

const extensionFor = (mime) =>
  ({ "image/png": "png", "image/webp": "webp", "image/gif": "gif", "image/svg+xml": "svg" })[mime] ?? "jpg";

function triggerDownload(href, filename) {
  const link = document.createElement("a");
  link.href = href;
  link.download = filename;
  link.style.display = "none";
  document.body.append(link);
  link.click();
  link.remove();
}

// Télécharge via fetch + blob; si le serveur d'images refuse le CORS,
// on ouvre l'image dans un nouvel onglet plutôt que d'échouer.

export async function downloadMedia(media) {
  try {
    const response = await fetch(media.url);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    triggerDownload(blobUrl, `image-visuora-${media.id}.${extensionFor(blob.type)}`);
    setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
  } catch (error) {
    console.error("Téléchargement direct impossible :", error);
    const opened = window.open(media.url, "_blank", "noopener");
    showToast(
      opened
        ? "Téléchargement direct impossible : l'image s'ouvre dans un nouvel onglet."
        : "Le téléchargement a échoué. Vérifiez votre connexion et réessayez.",
      { error: !opened },
    );
  }
}

/**
 * Branche les boutons favori / télécharger de la galerie (délégation d'événements)
 * et expose les mêmes actions à d'autres composants (visionneuse).
 * `onFavoriteChange(media, isFavorite, source)` permet à la page de réagir.
 */
export function setupMediaActions({ gallery, medias, onFavoriteChange = () => { } }) {
  const byId = indexById(medias);
  const listeners = new Set([onFavoriteChange]);

  function toggle(media, source = "grid") {
    const isFavorite = toggleFavorite(media.id);
    document
      .querySelectorAll(`.btn-icone[data-id="${media.id}"]`)
      .forEach((button) => setFavoriteState(button, isFavorite));
    listeners.forEach((listener) => listener(media, isFavorite, source));
    return isFavorite;
  }

  gallery?.addEventListener("click", async (e) => {
    const like = e.target.closest(".btn-icone");
    if (like) {
      const media = byId.get(like.dataset.id);
      if (media) toggle(media, "grid");
      return;
    }

    const download = e.target.closest(".btn-download");
    if (!download || download.disabled) return;
    const media = byId.get(download.dataset.id);
    if (!media?.url) return;

    download.disabled = true;
    try {
      await downloadMedia(media);
    } finally {
      download.disabled = false;
    }
  });

  return { byId, toggle, download: downloadMedia };
}
