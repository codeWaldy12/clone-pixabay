import {
    initTheme,
    loadMedias,
    activateFavoriteButtons,
    setupControls,
    showGalleryMessage,
    activateDownloadButtons,
} from "./gallery.js";

import { initViewer } from "./viewer.js"; 

initViewer();

const DATA_URL = "images.json";

const PREVIEW_COUNT = 52;

async function init() {
    initTheme();

    try {
        const { medias, favorites } = await loadMedias(DATA_URL);

        activateFavoriteButtons(document.querySelector(".gallery"), medias, favorites);
        activateDownloadButtons(document.querySelector(".gallery"), medias);

        setupControls({
            buttons: document.querySelectorAll(".btn:not(#btn-clean)"),
            getItems: () => medias,
            transform: (list) => list.slice(0, PREVIEW_COUNT),
        });
    } catch (error) {
        console.error(error);
        showGalleryMessage("Impossible de charger les médias. Réessayez plus tard.", { error: true });
    }
}

init();
