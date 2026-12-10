import {
    initTheme,
    loadMedias,
    saveFavorites,
    activateFavoriteButtons,
    setupControls,
    showGalleryMessage,
    activateDownloadButtons
} from "./gallery.js";

import { initViewer } from "./viewer.js"; 

initViewer();

const DATA_URL = "images.json";

const sortMedias = (list, order) =>
    order === "recent" ? list : [...list].reverse();

async function init() {
    initTheme();

    const gallery = document.querySelector(".gallery");
    const countMedia = document.querySelector(".favoris-count");
    const btnClean = document.querySelector("#btn-clean");

    try {
        const { medias, favorites } = await loadMedias(DATA_URL);

        const favoriteMedias = medias.filter((media) => favorites.has(media.id));

        function updateCount() {
            if (!countMedia) return;
            const n = favoriteMedias.length;
            countMedia.textContent = `${n} média${n > 1 ? "s" : ""}`;
        }

        const controls = setupControls({
            buttons: document.querySelectorAll(".btn:not(#btn-clean)"),
            select: document.querySelector("#select-wrapper"),
            getItems: () => favoriteMedias,
            transform: sortMedias,
            emptyMessage: "Aucun favori à afficher.",
        });

        updateCount();

        activateDownloadButtons(gallery, favoriteMedias);
        activateFavoriteButtons(gallery, medias, favorites, (media, btn) => {
            if (media.isFavorite) return;

            const index = favoriteMedias.indexOf(media);
            if (index !== -1) favoriteMedias.splice(index, 1);

            btn.closest(".gallery-image")?.remove();
            updateCount();

            if (!gallery.querySelector(".gallery-image")) controls.refresh();
        });

        btnClean?.addEventListener("click", () => {
            if (favoriteMedias.length === 0) return;
            if (!window.confirm("Supprimer tous vos favoris ?")) return;

            favoriteMedias.forEach((media) => {
                media.isFavorite = false;
            });
            favoriteMedias.length = 0; 
            favorites.clear();
            saveFavorites(favorites);

            updateCount();
            controls.refresh();
        });
    } catch (error) {
        console.error(error);
        showGalleryMessage("Impossible de charger vos favoris. Réessayez plus tard.", { error: true });
    }
}

init();
