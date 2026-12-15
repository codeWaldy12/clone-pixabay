import { DATA_URL } from "../config.js";
import { loadMedias } from "../services/medias.js";
import { setupMediaActions } from "../ui/actions.js";
import { getGallery, showGalleryMessage } from "../ui/gallery.js";
import { initTheme } from "../ui/theme.js";
import { initViewer } from "../ui/viewer.js";

/** Filtres de la page : boutons de catégorie (les liens .btn-search n'en font pas partie). */
export const filterButtons = () => document.querySelectorAll(".container-btn button.btn");

/**
 * Squelette commun des trois pages : thème, chargement des données,
 * actions (favori / téléchargement), visionneuse, message d'erreur.
 * `run({ medias, gallery, actions, viewer })` contient la logique propre à la page.
 */
export async function startPage(run, { errorMessage = "Impossible de charger les médias. Réessayez plus tard." } = {}) {
  initTheme();

  try {
    const medias = await loadMedias(DATA_URL);
    const gallery = getGallery();
    const handlers = { change: () => {} };

    const actions = setupMediaActions({
      gallery,
      medias,
      onFavoriteChange: (...args) => handlers.change(...args),
    });
    const viewer = initViewer({ gallery, actions });

    await run({
      medias,
      gallery,
      actions,
      viewer,
      onFavoriteChange: (handler) => { handlers.change = handler; },
    });
  } catch (error) {
    console.error(error);
    showGalleryMessage(errorMessage, { error: true });
  }
}
