import {
    initTheme,
    loadMedias,
    searchMedias,
    activateFavoriteButtons,
    setupControls,
    showGalleryMessage,
    normalize, 
    activateDownloadButtons
} from "./gallery.js";

import { initViewer } from "./viewer.js"; 

initViewer();

const DATA_URL = "images.json";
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
    const firstChild = gallery?.firstElementChild;
    const btnClean = document.querySelector("#btn-clean");
    const form = document.querySelector("form");
    const searchInput = document.querySelector("#input-search");
    const searchResult = document.querySelector("#search-result");

    try {
        const { medias, favorites } = await loadMedias(DATA_URL);

        const initialQuery = new URLSearchParams(window.location.search).get("q");
        let baseMedias = medias; 

        const controls = setupControls({
            buttons: document.querySelectorAll(".btn:not(#btn-clean)"),
            select: document.querySelector("#select-wrapper"),
            getItems: () => baseMedias,
            transform: applySelect,
        });

        function applySearch(rawInput) {
            const normalizedQuery = normalize(rawInput);

            if (firstChild) {
                gallery.replaceChildren(firstChild);
            } else {
                gallery.replaceChildren();
            }

            if (!normalizedQuery) {
                baseMedias = medias;
                if (searchInput) searchInput.value = "";
                if (searchResult) searchResult.innerHTML = "";
                controls.reset(btnClean?.dataset.value);
                
                return null;
            }

            const displayQuery = String(rawInput).replace(/\s+/g, " ").trim();

            if (searchInput) searchInput.value = displayQuery;
            if (searchResult) {
                searchResult.innerHTML = `
                    <p class="m-90">Résultats pour : </p>
                    <h2 id="search-title" class="m-90"></h2>
                `;
                searchResult.querySelector("#search-title").textContent = displayQuery;
            }

            baseMedias = searchMedias(medias, normalizedQuery);
            controls.reset(btnClean?.dataset.value);

            return displayQuery;
        }

        // Soumission du formulaire de recherche

        form?.addEventListener("submit", (e) => {
            e.preventDefault();
            const displayQuery = applySearch(searchInput.value);

            const url = new URL(window.location);
            displayQuery ? url.searchParams.set("q", displayQuery) : url.searchParams.delete("q");
            window.history.replaceState({}, "", url);
        });

        applySearch(initialQuery);

        activateFavoriteButtons(gallery, medias, favorites);
        activateDownloadButtons(gallery, medias);

        btnClean?.addEventListener("click", () => {
            controls.reset(btnClean.dataset.value);
        });
    } catch (error) {
        console.error(error);
        showGalleryMessage("Impossible de charger les médias. Réessayez plus tard.", { error: true });
    }
}

init();
