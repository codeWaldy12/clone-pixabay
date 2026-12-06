import {
    getDatasPixabay,
    createCard,
    getStorage,
    initTheme,
    activateFavoriteButtons,
    addActifClassOnBtn,
    filterByCategory
} from "./gallery.js";


// Initialisation du thème
initTheme();

// Récupération de tous les médias
const images = await getDatasPixabay("../images.json");

// Récupération des identifiants favoris
const savedFavorites = getStorage("favorites");

const favorites = new Set(
    JSON.parse(savedFavorites || "[]")
);

// Filtrage des médias
const imagesFilter = images.filter((image) => {
    return favorites.has(image.id);
});

// Initialisation de l'état des favoris
imagesFilter.forEach((image) => {
    image.isFavorite = true;
});

// Affichage des favoris
createCard(imagesFilter);

// Récupération de la galerie
const gallery = document.querySelector(".gallery");

// Boutons de filtre
const btn = document.querySelectorAll(".btn:not(#btn-clean)");

// Compteur de favoris
const countMedia = document.querySelector(".favoris-count");

function updateCount() {
    const n = gallery.children.length;
    countMedia.textContent = `${n} média${n > 1 ? "s" : ""}`;
}

updateCount();

// Gestion des interactions
activateFavoriteButtons(
    gallery,
    imagesFilter,
    favorites,
    (media, btn) => {

        if (!media.isFavorite) {

            // Supprimer la carte de l'affichage
            btn.closest(".gallery-image").remove();

            // Mettre à jour le tableau
            const index = imagesFilter.findIndex(
                image => image.id === media.id
            );

            if (index !== -1) {
                imagesFilter.splice(index, 1);
            }

            // Actualiser le compteur
            updateCount();
        }

    }
);

addActifClassOnBtn(btn);

filterByCategory(btn, imagesFilter, gallery);

const btnClean = document.querySelector("#btn-clean");

btnClean.addEventListener("click", () => {
    if (!gallery.hasChildNodes()) return;

    gallery.replaceChildren();
    favorites.clear();
    localStorage.removeItem("favorites");
    updateCount();
});

const selectWrapper = document.querySelector("#select-wrapper");

const sortImages = (order) =>
    order === "recent" ? [...imagesFilter] : [...imagesFilter].reverse();

selectWrapper.addEventListener("change", (e) => {
    gallery.replaceChildren();
    createCard(sortImages(e.target.value));
});