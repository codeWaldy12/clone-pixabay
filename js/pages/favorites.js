import { clearFavorites, getFavorites } from "../services/favorites.js";
import { setupControls } from "../ui/controls.js";
import { showToast } from "../ui/toast.js";
import { filterButtons, startPage } from "./bootstrap.js";

startPage(({ medias, gallery, viewer, onFavoriteChange }) => {
  const countEl = document.querySelector(".favoris-count");
  const btnClean = document.querySelector("#btn-clean");
  const byId = new Map(medias.map((media) => [media.id, media]));

  /** Médias favoris, du plus ancien au plus récent ajout. */
  const getFavoriteMedias = () =>
    [...getFavorites()].map((id) => byId.get(id)).filter(Boolean);

  const sortMedias = (list, order) => {
    const rank = new Map([...getFavorites()].map((id, i) => [id, i]));
    const sorted = [...list].sort((a, b) => rank.get(a.id) - rank.get(b.id));
    return order === "ancien" ? sorted : sorted.reverse();
  };

  function updateCount() {
    if (!countEl) return;
    const n = getFavoriteMedias().length;
    countEl.textContent = `${n} média${n > 1 ? "s" : ""}`;
  }

  const controls = setupControls({
    buttons: filterButtons(),
    select: document.querySelector("#select-wrapper"),
    getItems: getFavoriteMedias,
    transform: sortMedias,
    emptyMessage: "Aucun favori à afficher.",
  });

  updateCount();

  // Retirer un favori depuis la grille retire la carte ; depuis la visionneuse,
  // la grille est rafraîchie à la fermeture (l'utilisateur peut se raviser).
  let needsRefresh = false;
  onFavoriteChange((media, isFavorite, source) => {
    updateCount();
    if (source === "viewer") {
      needsRefresh = true;
      return;
    }
    if (isFavorite) return;

    gallery.querySelector(`.gallery-image[data-id="${media.id}"]`)?.remove();
    if (!gallery.querySelector(".gallery-image")) controls.refresh();
  });

  viewer?.onClose(() => {
    if (!needsRefresh) return;
    needsRefresh = false;
    controls.refresh();
  });

  btnClean?.addEventListener("click", () => {
    if (getFavoriteMedias().length === 0) return;
    if (!window.confirm("Supprimer tous vos favoris ?")) return;

    clearFavorites();
    updateCount();
    controls.refresh();
    showToast("Tous les favoris ont été supprimés.");
  });
}, { errorMessage: "Impossible de charger vos favoris. Réessayez plus tard." });
