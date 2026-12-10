import {
    initTheme,
    loadMedias,
    searchMedias,
    activateFavoriteButtons,
    setupControls,
    showGalleryMessage,
    normalize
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
    const firstChild = gallery?.firstElementChild;
    const btnClean = document.querySelector("#btn-clean");
    const form = document.querySelector("form");
    const searchInput = document.querySelector("#input-search");
    const searchResult = document.querySelector("#search-result");

    try {
        const { medias, favorites } = await loadMedias(DATA_URL);

        const initialQuery = new URLSearchParams(window.location.search).get("q");
        let baseMedias = [];

        const controls = setupControls({
            buttons: document.querySelectorAll(".btn:not(#btn-clean)"),
            select: document.querySelector("#select-wrapper"),
            getItems: () => baseMedias,
            transform: applySelect,
        });

        function runSearch(rawInput) {
            const normalizedQuery = normalize(rawInput);

            if (!normalizedQuery) {
                baseMedias = [];
                searchResult.innerHTML = "";
                showGalleryMessage("Aucun mot-clé de recherche fourni.", { error: true });
                return;
            }

            const displayQuery = String(rawInput).replace(/\s+/g, " ").trim();

            if (firstChild) {
                gallery.replaceChildren(firstChild);
            } else {
                gallery.replaceChildren();
            }

            searchInput.value = displayQuery;
            searchResult.innerHTML = `
                <p class="m-90">Résultats pour : </p>
                <h2 id="search-title" class="m-90"></h2>
            `;
            searchResult.querySelector("#search-title").textContent = displayQuery;

            baseMedias = searchMedias(medias, normalizedQuery);
            controls.reset(btnClean?.dataset.value);

            return displayQuery;
        }

        form?.addEventListener("submit", (e) => {
            e.preventDefault();
            const displayQuery = runSearch(searchInput.value);

            const url = new URL(window.location);
            displayQuery ? url.searchParams.set("q", displayQuery) : url.searchParams.delete("q");
            window.history.replaceState({}, "", url);
        });

        runSearch(initialQuery);

        activateFavoriteButtons(gallery, medias, favorites);

        btnClean?.addEventListener("click", () => {
            controls.reset(btnClean.dataset.value);
        });
    } catch (error) {
        console.error(error);
        showGalleryMessage("Impossible de charger les médias. Réessayez plus tard.", { error: true });
    }
}

init();
