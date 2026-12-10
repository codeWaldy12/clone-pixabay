import {
    initTheme,
    loadMedias,
    searchMedias,
    activateFavoriteButtons,
    setupControls,
    showGalleryMessage,
} from "./gallery.js";

const DATA_URL = "../images.json";
const MIN_LIKES = 1000;
const MIN_RATING = 3.5;

function applySelect(list, value) {
    switch (value) {
        case "populaire":
            return list.filter((media) => media.likes > MIN_LIKES);
        case "notes":
            return list.filter((media) => media.rating > MIN_RATING);
        default:
            return list;
    }
}

async function init() {
    initTheme();

    const gallery = document.querySelector(".gallery");
    const btnClean = document.querySelector("#btn-clean");
    const searchTitle = document.querySelector("#search-title");
    const searchInput = document.querySelector("#input-search");

    try {
        const { medias, favorites } = await loadMedias(DATA_URL);

        const rawQuery = (new URLSearchParams(window.location.search).get("q") ?? "").trim();

        if (searchInput) searchInput.value = rawQuery;      
        if (searchTitle) searchTitle.textContent = rawQuery; 

        const baseMedias = searchMedias(medias, rawQuery);

        activateFavoriteButtons(gallery, medias, favorites);

        const controls = setupControls({
            buttons: document.querySelectorAll(".btn:not(#btn-clean)"),
            select: document.querySelector("#select-wrapper"),
            getItems: () => baseMedias,
            transform: applySelect,
        });

        // Réinitialise les filtres 
        btnClean?.addEventListener("click", () => {
            controls.reset(btnClean.dataset.value);
        });
    } catch (error) {
        console.error(error);
        showGalleryMessage("Impossible de charger les médias. Réessayez plus tard.", { error: true });
    }
}

init();
