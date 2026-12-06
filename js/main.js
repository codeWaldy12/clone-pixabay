import {
    initTheme,
    getStorage,
    getDatasPixabay,
    createCard,
    activateFavoriteButtons,
    filterByCategory,
    addActifClassOnBtn
} from "./gallery.js";

initTheme();

const medias = await getDatasPixabay('../images.json');

const firstFiftyTwoMedias = medias.slice(0, 52);

const savedFavorites = getStorage("favorites");

const favorites = new Set(JSON.parse(savedFavorites || "[]"));

medias.forEach((media) => {
    media.isFavorite = favorites.has(media.id);
});

createCard(firstFiftyTwoMedias);

const gallery = document.querySelector(".gallery");

activateFavoriteButtons(gallery, medias, favorites);

const btn = document.querySelectorAll(".btn:not(#btn-clean)");

addActifClassOnBtn(btn);

filterByCategory(btn, medias, gallery);
